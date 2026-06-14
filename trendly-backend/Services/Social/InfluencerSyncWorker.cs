using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Trendly.Data;
using Trendly.Models;
using Trendly.Options;
using Trendly.Services.Caching;

namespace Trendly.Services.Social;

/// <summary>
/// Hydrates Instagram handles via Business Discovery on a rate-limited cadence.
///
/// Cadence:
///   • Startup: run the credential bootstrap + influencer-CSV seeder, then
///     immediately process the first batch.
///   • While the queue has work AND credentials are configured: drain
///     <c>BatchSize</c> handles, sleep <c>BatchDelaySeconds</c>, repeat.
///   • Empty queue but stale rows in DB: refresh up to <c>BatchSize</c> of
///     them per tick.
///   • Nothing to do: sleep <c>IdleDays</c>, then re-evaluate.
///   • No credentials: sleep <c>NoCredentialsBackoff</c> so the operator can
///     configure a token without the worker burning CPU.
///
/// New-handle outcomes:
///   • <see cref="DiscoveryOutcome.Ok"/>       → insert profile + account + stats.
///   • <see cref="DiscoveryOutcome.Permanent"/> → drop from queue, do not insert.
///   • <see cref="DiscoveryOutcome.Transient"/> → re-queue with attempt counter,
///                                                 give up after <c>MaxRetryAttempts</c>.
///
/// Stale-row outcomes (row already in DB):
///   • <see cref="DiscoveryOutcome.Ok"/>       → update.
///   • <see cref="DiscoveryOutcome.Permanent"/> → leave row as-is (do not update).
///   • <see cref="DiscoveryOutcome.Transient"/> → leave row as-is (will retry next pass).
/// </summary>
public class InfluencerSyncWorker : BackgroundService
{
    private static readonly TimeSpan NoCredentialsBackoff = TimeSpan.FromHours(1);
    private static readonly TimeSpan ErrorBackoff = TimeSpan.FromMinutes(1);

    private readonly IServiceProvider _services;
    private readonly IOptionsMonitor<InfluencerSeedOptions> _options;
    private readonly ILogger<InfluencerSyncWorker> _logger;

    public InfluencerSyncWorker(
        IServiceProvider services,
        IOptionsMonitor<InfluencerSeedOptions> options,
        ILogger<InfluencerSyncWorker> logger)
    {
        _services = services; _options = options; _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!_options.CurrentValue.Enabled)
        {
            _logger.LogInformation("InfluencerSyncWorker disabled by config; exiting.");
            return;
        }

        _logger.LogInformation("InfluencerSyncWorker started.");

        try
        {
            using var scope = _services.CreateScope();
            var credentialSeeder = scope.ServiceProvider.GetRequiredService<IDiscoveryCredentialSeeder>();
            await credentialSeeder.EnsureAsync(stoppingToken);

            var influencerSeeder = scope.ServiceProvider.GetRequiredService<IInfluencerSeeder>();
            await influencerSeeder.SeedAsync(stoppingToken);
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { return; }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Startup seed pass failed; sync loop will continue regardless.");
        }

        while (!stoppingToken.IsCancellationRequested)
        {
            var opts = _options.CurrentValue;
            TimeSpan nextDelay;

            try
            {
                using var scope = _services.CreateScope();
                var sp = scope.ServiceProvider;

                var discovery = sp.GetRequiredService<IInstagramDiscoveryService>();
                if (!await discovery.HasCredentialsAsync(stoppingToken))
                {
                    nextDelay = NoCredentialsBackoff;
                }
                else
                {
                    var processed = await ProcessTickAsync(sp, opts, stoppingToken);
                    nextDelay = processed > 0
                        ? TimeSpan.FromSeconds(opts.BatchDelaySeconds)
                        : TimeSpan.FromDays(opts.IdleDays);
                }
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { return; }
            catch (Exception ex)
            {
                _logger.LogError(ex, "InfluencerSyncWorker batch failed; backing off {Delay}.", ErrorBackoff);
                nextDelay = ErrorBackoff;
            }

            try { await Task.Delay(nextDelay, stoppingToken); }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { return; }
        }
    }

    /// <summary>
    /// One worker tick. First drains the per-provider Redis seed queue (new
    /// handles); if there's still budget left and the queue is empty, refreshes
    /// stale rows already in the DB. Returns the total number of handles
    /// touched so the caller can decide between the active and idle delay.
    /// </summary>
    private async Task<int> ProcessTickAsync(IServiceProvider sp, InfluencerSeedOptions opts, CancellationToken ct)
    {
        var queue = sp.GetRequiredService<ISocialQueue>();
        var queueDepth = await queue.CountAsync(SocialProvider.Instagram, ct);
        var pendingInDb = await sp.GetRequiredService<ApplicationDbContext>().SocialAccounts
            .CountAsync(sa => sa.Provider == SocialProvider.Instagram &&
                              (sa.LastSyncedAt == null || sa.LastSyncedAt < DateTime.UtcNow.AddDays(-opts.StaleDays)), ct);

        _logger.LogInformation(
            "InfluencerSyncWorker tick: queue={QueueDepth}, db_stale={StaleInDb}",
            queueDepth, pendingInDb);

        var newHandlesProcessed = await ProcessNewHandlesAsync(sp, opts, ct);
        var remaining = opts.BatchSize - newHandlesProcessed;
        var refreshed = remaining > 0 ? await ProcessStaleRowsAsync(sp, opts, remaining, ct) : 0;

        var total = newHandlesProcessed + refreshed;
        if (total > 0)
        {
            _logger.LogInformation(
                "InfluencerSyncWorker: tick processed (new={New}, refreshed={Refreshed})",
                newHandlesProcessed, refreshed);
        }
        return total;
    }

    /// <summary>
    /// Drains up to <see cref="InfluencerSeedOptions.BatchSize"/> handles from
    /// the seed queue. For each handle: race-checks the DB, calls discovery,
    /// then inserts on Ok / re-queues on Transient / drops on Permanent.
    /// </summary>
    private async Task<int> ProcessNewHandlesAsync(IServiceProvider sp, InfluencerSeedOptions opts, CancellationToken ct)
    {
        var queue = sp.GetRequiredService<ISocialQueue>();
        var db = sp.GetRequiredService<ApplicationDbContext>();
        var discovery = sp.GetRequiredService<IInstagramDiscoveryService>();
        var avatars = sp.GetRequiredService<IInfluencerAvatarService>();

        var processed = 0;

        for (var i = 0; i < opts.BatchSize; i++)
        {
            ct.ThrowIfCancellationRequested();

            var handle = await queue.DequeueAsync(SocialProvider.Instagram, ct);
            if (handle is null) break;

            var lower = NormalizeHandle(handle);
            if (string.IsNullOrEmpty(lower)) continue;

            // Race protection: if a search-fallback (or another worker
            // replica) already inserted this handle, ack and move on.
            var alreadyExists = await db.SocialAccounts.AnyAsync(
                sa => sa.Provider == SocialProvider.Instagram && sa.Handle.ToLower() == lower, ct);
            if (alreadyExists)
            {
                await queue.ClearAttemptsAsync(SocialProvider.Instagram, lower, ct);
                processed++;
                continue;
            }

            DiscoveryResponse response;
            try
            {
                response = await discovery.PullByUsernameAsync(lower, ct);
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Discovery threw while hydrating @{Handle}; treating as Transient.", lower);
                response = DiscoveryResponse.Transient($"throw: {ex.GetType().Name}");
            }

            switch (response.Outcome)
            {
                case DiscoveryOutcome.Ok when response.Data is not null:
                    await PersistNewProfileAsync(db, avatars, lower, response.Data, ct);
                    await queue.ClearAttemptsAsync(SocialProvider.Instagram, lower, ct);
                    processed++;
                    break;

                case DiscoveryOutcome.Permanent:
                    _logger.LogInformation(
                        "Dropping @{Handle}: discovery returned Permanent ({Reason}).",
                        lower, response.Reason ?? "unspecified");
                    await queue.ClearAttemptsAsync(SocialProvider.Instagram, lower, ct);
                    processed++;
                    break;

                case DiscoveryOutcome.Transient:
                default:
                    var requeued = await queue.RequeueAsync(SocialProvider.Instagram, lower, opts.MaxRetryAttempts, ct);
                    if (!requeued)
                    {
                        _logger.LogWarning(
                            "Giving up on @{Handle} after {MaxAttempts} transient failures (last reason: {Reason}).",
                            lower, opts.MaxRetryAttempts, response.Reason ?? "unspecified");
                    }
                    processed++;
                    break;
            }
        }

        return processed;
    }

    /// <summary>
    /// Refreshes up to <paramref name="budget"/> already-hydrated rows whose
    /// <c>LastSyncedAt</c> is older than <c>StaleDays</c>. On error, leaves the
    /// row untouched (per ops decision: never overwrite good data with a
    /// transient or permanent failure response).
    /// </summary>
    private async Task<int> ProcessStaleRowsAsync(IServiceProvider sp, InfluencerSeedOptions opts, int budget, CancellationToken ct)
    {
        if (budget <= 0) return 0;

        var db = sp.GetRequiredService<ApplicationDbContext>();
        var discovery = sp.GetRequiredService<IInstagramDiscoveryService>();
        var avatars = sp.GetRequiredService<IInfluencerAvatarService>();

        var staleBefore = DateTime.UtcNow.AddDays(-opts.StaleDays);
        var batch = await db.SocialAccounts
            .Where(sa => sa.Provider == SocialProvider.Instagram &&
                         (sa.LastSyncedAt == null || sa.LastSyncedAt < staleBefore))
            .OrderBy(sa => sa.LastSyncedAt == null ? 0 : 1)
            .ThenBy(sa => sa.LastSyncedAt)
            .Take(budget)
            .Include(sa => sa.InfluencerProfile)
            .Include(sa => sa.Stats)
            .ToListAsync(ct);

        if (batch.Count == 0) return 0;

        var refreshed = 0;
        foreach (var account in batch)
        {
            ct.ThrowIfCancellationRequested();

            DiscoveryResponse response;
            try
            {
                response = await discovery.PullByUsernameAsync(account.Handle, ct);
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Discovery threw while refreshing @{Handle}", account.Handle);
                continue;
            }

            if (response.Outcome != DiscoveryOutcome.Ok || response.Data is null)
            {
                _logger.LogDebug(
                    "Refresh @{Handle} → {Outcome} ({Reason}); leaving row unchanged.",
                    account.Handle, response.Outcome, response.Reason ?? "unspecified");
                continue;
            }

            await ApplyRefreshAsync(db, avatars, account, response.Data, ct);
            refreshed++;
        }

        if (refreshed > 0) await db.SaveChangesAsync(ct);
        return refreshed;
    }

    /// <summary>
    /// Inserts a brand-new <see cref="InfluencerProfile"/>, its primary
    /// <see cref="SocialAccount"/>, and the hydrated <see cref="SocialAccountStats"/>
    /// row in one transaction. Mirrors the shape produced by the in-app
    /// search fallback so both code paths converge on identical persistence.
    /// </summary>
    private async Task PersistNewProfileAsync(
        ApplicationDbContext db,
        IInfluencerAvatarService avatars,
        string handle,
        InstagramDiscoveryResult result,
        CancellationToken ct)
    {
        var resolvedHandle = NormalizeHandle(result.Username ?? handle);
        var avatarFileId = await TryDownloadAvatarAsync(avatars, resolvedHandle, result.ProfilePictureUrl, ct);

        var now = DateTime.UtcNow;
        var profileId = Guid.NewGuid();
        var accountId = Guid.NewGuid();
        var followers = result.FollowersCount ?? 0;

        db.InfluencerProfiles.Add(new InfluencerProfile
        {
            Id = profileId,
            UserId = null,
            FullName = result.FullName ?? string.Empty,
            Bio = result.Biography,
            Source = InfluencerSource.Discovered,
            ProfilePictureFileId = avatarFileId,
            CreatedAt = now,
            UpdatedAt = now,
        });

        db.SocialAccounts.Add(new SocialAccount
        {
            Id = accountId,
            InfluencerProfileId = profileId,
            Provider = SocialProvider.Instagram,
            ExternalId = string.IsNullOrEmpty(result.ExternalId) ? resolvedHandle : result.ExternalId,
            Handle = resolvedHandle,
            IsPrimary = true,
            LastSyncedAt = now,
            CreatedAt = now,
            UpdatedAt = now,
        });

        db.SocialAccountStats.Add(new SocialAccountStats
        {
            Id = Guid.NewGuid(),
            SocialAccountId = accountId,
            FollowerCount = followers,
            FollowingCount = result.FollowsCount ?? 0,
            PostCount = result.MediaCount ?? 0,
            AverageLikes = result.AverageLikes,
            AverageComments = result.AverageComments,
            EngagementRate = InstagramEngagement.RateFromAverages(
                result.AverageLikes, result.AverageComments, followers),
            LastSyncedAt = now,
            UpdatedAt = now,
        });

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex)
        {
            // (Provider, Handle) collision - another writer beat us to it. Treat
            // as success: the row exists, the handle is hydrated.
            _logger.LogDebug(ex, "Persist of @{Handle} hit a DB constraint; another row likely won the race.", resolvedHandle);
        }
    }

    /// <summary>
    /// Updates an existing row with the latest discovery snapshot. Each field
    /// is only written when the API returned a value, so a partial response
    /// never wipes prior data.
    /// </summary>
    private static async Task ApplyRefreshAsync(
        ApplicationDbContext db,
        IInfluencerAvatarService avatars,
        SocialAccount account,
        InstagramDiscoveryResult result,
        CancellationToken ct)
    {
        var now = DateTime.UtcNow;

        if (!string.IsNullOrEmpty(result.ExternalId)) account.ExternalId = result.ExternalId;
        if (!string.IsNullOrEmpty(result.Username)) account.Handle = result.Username;
        account.LastSyncedAt = now;
        account.UpdatedAt = now;

        var profile = account.InfluencerProfile;
        if (profile is not null)
        {
            if (!string.IsNullOrWhiteSpace(result.FullName)) profile.FullName = result.FullName;
            if (!string.IsNullOrWhiteSpace(result.Biography)) profile.Bio = result.Biography;
            profile.UpdatedAt = now;

            if (!string.IsNullOrWhiteSpace(result.ProfilePictureUrl))
            {
                var newAvatarId = await avatars.DownloadAndStoreAsync(profile.ProfilePictureFileId, result.ProfilePictureUrl, ct);
                if (newAvatarId is not null) profile.ProfilePictureFileId = newAvatarId;
            }
        }

        var stats = account.Stats
            ?? await db.SocialAccountStats.FirstOrDefaultAsync(s => s.SocialAccountId == account.Id, ct);
        if (stats is null)
        {
            stats = new SocialAccountStats { Id = Guid.NewGuid(), SocialAccountId = account.Id };
            db.SocialAccountStats.Add(stats);
        }

        if (result.FollowersCount is { } followers) stats.FollowerCount = followers;
        if (result.FollowsCount is { } following) stats.FollowingCount = following;
        if (result.MediaCount is { } posts) stats.PostCount = posts;
        if (result.AverageLikes is { } likes) stats.AverageLikes = likes;
        if (result.AverageComments is { } comments) stats.AverageComments = comments;

        // Recompute engagement only when the new sample lets us - otherwise
        // we'd erase a previously valid value with null on a partial refresh.
        var rate = InstagramEngagement.RateFromAverages(
            result.AverageLikes, result.AverageComments, stats.FollowerCount);
        if (rate is not null) stats.EngagementRate = rate;

        stats.LastSyncedAt = now;
        stats.UpdatedAt = now;
    }

    private async Task<Guid?> TryDownloadAvatarAsync(IInfluencerAvatarService avatars, string handle, string? remoteUrl, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(remoteUrl)) return null;
        try
        {
            return await avatars.DownloadAndStoreAsync(previousFileId: null, remoteUrl, ct);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
        catch (Exception ex)
        {
            _logger.LogDebug(ex, "Avatar download failed for @{Handle}", handle);
            return null;
        }
    }

    private static string NormalizeHandle(string raw) =>
        raw.Trim().TrimStart('@').ToLowerInvariant();
}
