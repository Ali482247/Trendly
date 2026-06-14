using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Common;
using Trendly.Contracts.Influencers;
using Trendly.Data;
using Trendly.Models;
using Trendly.Services.Social;

namespace Trendly.Services;

public record InfluencerOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IInfluencerService
{
    Task<InfluencerOutcome<InfluencerSummaryDto>> GetMineAsync(Guid userId, CancellationToken ct = default);
    Task<InfluencerOutcome<InfluencerSummaryDto>> UpdateMineAsync(Guid userId, UpdateInfluencerProfileRequest req, CancellationToken ct = default);
    Task<InfluencerOutcome<InfluencerSummaryDto>> GetAsync(Guid id, CancellationToken ct = default);
    Task<PageResponse<InfluencerSummaryDto>> DiscoverAsync(InfluencerDiscoveryQuery q, CancellationToken ct = default);
    Task<InfluencerOutcome<InfluencerSummaryDto>> GetByUsernameAsync(string username, CancellationToken ct = default);
    Task<IReadOnlyList<InfluencerSummaryDto>> CompareAsync(IEnumerable<string> slugs, CancellationToken ct = default);
    Task<IReadOnlyList<InfluencerSummaryDto>> RecommendedAsync(int limit, CancellationToken ct = default);
    Task<IReadOnlyList<InfluencerSummaryDto>> RecentAsync(int limit, CancellationToken ct = default);
    Task<InfluencerOutcome<InfluencerDemographicsDto>> GetDemographicsAsync(string slug, CancellationToken ct = default);
}

public class InfluencerService : IInfluencerService
{
    private readonly ApplicationDbContext _db;
    private readonly IFileStorageService _files;
    private readonly IHttpContextAccessor _http;
    private readonly IInstagramDiscoveryService _instagram;
    private readonly IInfluencerAvatarService _avatars;
    private readonly ILogger<InfluencerService> _logger;

    public InfluencerService(
        ApplicationDbContext db,
        IFileStorageService files,
        IHttpContextAccessor http,
        IInstagramDiscoveryService instagram,
        IInfluencerAvatarService avatars,
        ILogger<InfluencerService> logger)
    {
        _db = db; _files = files; _http = http; _instagram = instagram; _avatars = avatars; _logger = logger;
    }

    /// <summary>
    /// Public-surface gate: hide stub rows that the Business Discovery worker
    /// hasn't hydrated yet. Claimed profiles (a real user has linked their
    /// account) are always visible; discovered profiles must have at least
    /// one social account with a synced stats row.
    /// </summary>
    private static Expression<Func<InfluencerProfile, bool>> ListablePredicate() =>
        p => p.UserId != null
             || p.SocialAccounts.Any(sa => sa.Stats != null && sa.Stats.LastSyncedAt != null);

    public async Task<InfluencerOutcome<InfluencerSummaryDto>> GetMineAsync(Guid userId, CancellationToken ct = default)
    {
        var p = await _db.InfluencerProfiles.FirstOrDefaultAsync(x => x.UserId == userId, ct);
        if (p is null) return new(false, "influencer.not_found", null);
        return new(true, null, await Load(p.Id, ct));
    }

    public async Task<InfluencerOutcome<InfluencerSummaryDto>> UpdateMineAsync(Guid userId, UpdateInfluencerProfileRequest req, CancellationToken ct = default)
    {
        var p = await _db.InfluencerProfiles.FirstOrDefaultAsync(x => x.UserId == userId, ct);
        if (p is null) return new(false, "influencer.not_found", null);

        if (req.FullName is not null) p.FullName = req.FullName.Trim();
        if (req.Bio is not null) p.Bio = req.Bio;
        if (req.Gender is not null) p.Gender = req.Gender;
        if (req.Country is not null) p.Country = req.Country;
        if (req.City is not null) p.City = req.City;
        if (req.Languages is not null) p.Languages = req.Languages;
        if (req.DateOfBirth is not null) p.DateOfBirth = req.DateOfBirth;
        if (req.ProfilePictureFileId is not null)
        {
            var exists = await _db.Files.AnyAsync(f => f.Id == req.ProfilePictureFileId, ct);
            if (!exists) return new(false, "influencer.picture_not_found", null);
            p.ProfilePictureFileId = req.ProfilePictureFileId;
        }
        p.UpdatedAt = DateTime.UtcNow;

        if (req.CategoryIds is not null)
        {
            await _db.InfluencerCategories.Where(ic => ic.InfluencerProfileId == p.Id).ExecuteDeleteAsync(ct);
            foreach (var cid in req.CategoryIds.Distinct())
                _db.InfluencerCategories.Add(new InfluencerCategory { InfluencerProfileId = p.Id, CategoryId = cid });
        }

        await _db.SaveChangesAsync(ct);
        return new(true, null, await Load(p.Id, ct));
    }

    public async Task<InfluencerOutcome<InfluencerSummaryDto>> GetAsync(Guid id, CancellationToken ct = default)
    {
        var exists = await _db.InfluencerProfiles.AnyAsync(x => x.Id == id, ct);
        if (!exists) return new(false, "influencer.not_found", null);
        return new(true, null, await Load(id, ct));
    }

    public async Task<PageResponse<InfluencerSummaryDto>> DiscoverAsync(InfluencerDiscoveryQuery q, CancellationToken ct = default)
    {
        var query = _db.InfluencerProfiles
            .Where(ListablePredicate());

        // Strip a leading '@' so users can paste "@handle" into the search box.
        var rawSearch = q.Search?.Trim().TrimStart('@');
        if (!string.IsNullOrWhiteSpace(rawSearch))
        {
            var s = rawSearch.ToLowerInvariant();
            query = query.Where(p =>
                p.FullName.ToLower().Contains(s) ||
                (p.Bio != null && p.Bio.ToLower().Contains(s)) ||
                p.SocialAccounts.Any(sa => sa.Handle.ToLower().Contains(s)));
        }
        if (q.Country is not null) query = query.Where(p => p.Country == q.Country);
        if (q.Region is not null) query = query.Where(p => p.City == q.Region);
        if (q.Gender is not null) query = query.Where(p => p.Gender == q.Gender);
        if (q.Source is not null) query = query.Where(p => p.Source == q.Source);
        if (q.CategoryIds is not null && q.CategoryIds.Count > 0)
        {
            var ids = q.CategoryIds.ToArray();
            query = query.Where(p => p.Categories.Any(ic => ids.Contains(ic.CategoryId)));
        }
        if (q.MinFollowers is not null)
        {
            query = query.Where(p => p.SocialAccounts.Any(sa => sa.Stats != null && sa.Stats.FollowerCount >= q.MinFollowers));
        }
        if (q.MaxFollowers is not null)
        {
            query = query.Where(p => p.SocialAccounts.Any(sa => sa.Stats != null && sa.Stats.FollowerCount <= q.MaxFollowers));
        }
        if (q.MinEngagementRate is not null)
        {
            query = query.Where(p => p.SocialAccounts.Any(sa => sa.Stats != null && sa.Stats.EngagementRate >= q.MinEngagementRate));
        }
        if (q.MaxEngagementRate is not null)
        {
            query = query.Where(p => p.SocialAccounts.Any(sa => sa.Stats != null && sa.Stats.EngagementRate <= q.MaxEngagementRate));
        }
        if (q.SocialNetworks is not null && q.SocialNetworks.Count > 0)
        {
            var providers = q.SocialNetworks.Distinct().ToArray();
            query = query.Where(p => p.SocialAccounts.Any(sa => providers.Contains(sa.Provider)));
        }
        if (q.MinAge is not null || q.MaxAge is not null)
        {
            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            // Translate age bounds into DateOfBirth bounds; require DoB for any age filter.
            if (q.MaxAge is not null)
            {
                // Must be born on/after this date to be at most MaxAge years old.
                var minDob = today.AddYears(-(q.MaxAge.Value + 1)).AddDays(1);
                query = query.Where(p => p.DateOfBirth != null && p.DateOfBirth >= minDob);
            }
            if (q.MinAge is not null)
            {
                // Must be born on/before this date to be at least MinAge years old.
                var maxDob = today.AddYears(-q.MinAge.Value);
                query = query.Where(p => p.DateOfBirth != null && p.DateOfBirth <= maxDob);
            }
        }

        var total = await query.LongCountAsync(ct);
        var ids2 = await query
            .OrderBy(p => p.FullName)
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(p => p.Id)
            .ToListAsync(ct);

        var items = new List<InfluencerSummaryDto>();
        foreach (var id in ids2) items.Add(await Load(id, ct));

        var fallback = await TryAppendInstagramFallbackAsync(rawSearch, q.Page, items, ct);
        if (fallback is not null)
        {
            items.Insert(0, fallback);
            total += 1;
        }

        return new PageResponse<InfluencerSummaryDto>
        {
            Page = q.Page,
            PageSize = q.PageSize,
            Total = total,
            Items = items,
        };
    }

    /// <summary>
    /// When the search term looks like an Instagram handle and the local DB has
    /// no exact match, fetches the profile from Business Discovery and persists
    /// it (mirroring the seeded-stub shape, but already hydrated). Returns the
    /// freshly-loaded summary so it can be prepended to the result page.
    ///
    /// Returns <c>null</c> when:
    /// <list type="bullet">
    /// <item>the request is past page 1 (the fallback only fires once per query)</item>
    /// <item>the search term doesn't look like a handle</item>
    /// <item>an exact-handle row is already present in <paramref name="dbItems"/></item>
    /// <item>Business Discovery has no credentials, returns nothing, or errors out</item>
    /// </list>
    /// </summary>
    private async Task<InfluencerSummaryDto?> TryAppendInstagramFallbackAsync(
        string? rawSearch,
        int page,
        IReadOnlyList<InfluencerSummaryDto> dbItems,
        CancellationToken ct)
    {
        if (page != 1) return null;
        if (!LooksLikeInstagramHandle(rawSearch)) return null;

        var handle = rawSearch!.ToLowerInvariant();
        if (HasExactInstagramMatch(dbItems, handle)) return null;

        var newId = await TryPersistInstagramHandleAsync(handle, ct);
        return newId is null ? null : await Load(newId.Value, ct);
    }

    private static bool HasExactInstagramMatch(IEnumerable<InfluencerSummaryDto> items, string lowerHandle) =>
        items.Any(i => i.SocialAccounts.Any(sa =>
            sa.Provider == SocialProvider.Instagram &&
            sa.Handle.Equals(lowerHandle, StringComparison.OrdinalIgnoreCase)));

    /// <summary>
    /// Instagram handle constraints: 3-30 characters, letters/digits/underscores/dots only.
    /// The lower bound (3) keeps short keystrokes like "ab" from triggering an external API call.
    /// </summary>
    private static bool LooksLikeInstagramHandle(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return false;
        if (value.Length is < 3 or > 30) return false;

        foreach (var c in value)
        {
            var allowed = char.IsLetterOrDigit(c) || c == '_' || c == '.';
            if (!allowed) return false;
        }
        return true;
    }

    /// <summary>
    /// Pulls the IG profile from Business Discovery and persists it as a real
    /// <see cref="InfluencerProfile"/> + <see cref="SocialAccount"/> + stats row.
    /// Subsequent searches for the same handle hit the local catalog instead of
    /// the remote API.
    ///
    /// Returns the new profile id, or <c>null</c> when the discovery call yielded
    /// nothing (no credentials, IG returned an error, network failure, etc.).
    /// </summary>
    private async Task<Guid?> TryPersistInstagramHandleAsync(string handle, CancellationToken ct)
    {
        var response = await TryPullDiscoveryAsync(handle, ct);
        if (response.Outcome != DiscoveryOutcome.Ok || response.Data is null) return null;
        var result = response.Data;

        var resolvedHandle = NormalizeHandle(result.Username ?? handle);

        // The IG fetch can take seconds; another concurrent search for the same
        // handle may have already inserted the row while we were waiting.
        var alreadyInserted = await FindInstagramProfileIdByHandleAsync(resolvedHandle, ct);
        if (alreadyInserted is not null) return alreadyInserted;

        var avatarFileId = await TryDownloadAvatarAsync(handle, result.ProfilePictureUrl, ct);
        var (profile, account, stats) = BuildPersistedEntities(resolvedHandle, result, avatarFileId);

        _db.InfluencerProfiles.Add(profile);
        _db.SocialAccounts.Add(account);
        _db.SocialAccountStats.Add(stats);

        try
        {
            await _db.SaveChangesAsync(ct);
            return profile.Id;
        }
        catch (DbUpdateException ex)
        {
            // (Provider, ExternalId) or (Provider, Handle) collision - a
            // concurrent request beat us to the insert. Return the winner's id
            // so the caller still gets a real, navigable profile.
            _logger.LogDebug(
                ex,
                "Persist of IG @{Handle} hit a DB constraint; another row likely won the race.",
                handle);
            return await FindInstagramProfileIdByHandleAsync(resolvedHandle, ct);
        }
    }

    private async Task<DiscoveryResponse> TryPullDiscoveryAsync(string handle, CancellationToken ct)
    {
        try
        {
            return await _instagram.PullByUsernameAsync(handle, ct);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
        catch (Exception ex)
        {
            _logger.LogDebug(ex, "Instagram fallback fetch failed for @{Handle}", handle);
            return DiscoveryResponse.Transient($"throw: {ex.GetType().Name}");
        }
    }

    private async Task<Guid?> TryDownloadAvatarAsync(string handle, string? remoteUrl, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(remoteUrl)) return null;
        try
        {
            return await _avatars.DownloadAndStoreAsync(previousFileId: null, remoteUrl, ct);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
        catch (Exception ex)
        {
            _logger.LogDebug(ex, "Avatar download failed for @{Handle}", handle);
            return null;
        }
    }

    /// <summary>
    /// Builds the three rows that mirror what the seeder + sync worker would
    /// have produced together: a profile, its primary IG social account, and an
    /// already-hydrated stats row. Timestamps are taken from a single moment
    /// so created/updated/synced fields stay consistent across the trio.
    /// </summary>
    private static (InfluencerProfile profile, SocialAccount account, SocialAccountStats stats)
        BuildPersistedEntities(string handle, InstagramDiscoveryResult result, Guid? avatarFileId)
    {
        var now = DateTime.UtcNow;
        var profileId = Guid.NewGuid();
        var accountId = Guid.NewGuid();

        var profile = new InfluencerProfile
        {
            Id = profileId,
            UserId = null,
            FullName = result.FullName ?? string.Empty,
            Bio = result.Biography,
            Source = InfluencerSource.Discovered,
            ProfilePictureFileId = avatarFileId,
            CreatedAt = now,
            UpdatedAt = now,
        };

        var account = new SocialAccount
        {
            Id = accountId,
            InfluencerProfileId = profileId,
            Provider = SocialProvider.Instagram,
            // ExternalId is required + unique per provider. Discovery normally
            // returns the IG numeric id; if absent (rare), use the handle so
            // the row remains insertable.
            ExternalId = string.IsNullOrEmpty(result.ExternalId) ? handle : result.ExternalId,
            Handle = handle,
            IsPrimary = true,
            LastSyncedAt = now,
            CreatedAt = now,
            UpdatedAt = now,
        };

        var followerCount = result.FollowersCount ?? 0;
        var stats = new SocialAccountStats
        {
            Id = Guid.NewGuid(),
            SocialAccountId = accountId,
            FollowerCount = followerCount,
            FollowingCount = result.FollowsCount ?? 0,
            PostCount = result.MediaCount ?? 0,
            AverageLikes = result.AverageLikes,
            AverageComments = result.AverageComments,
            EngagementRate = InstagramEngagement.RateFromAverages(
                result.AverageLikes, result.AverageComments, followerCount),
            LastSyncedAt = now,
            UpdatedAt = now,
        };

        return (profile, account, stats);
    }

    private static string NormalizeHandle(string raw) =>
        raw.Trim().TrimStart('@').ToLowerInvariant();

    private Task<Guid?> FindInstagramProfileIdByHandleAsync(string lowerHandle, CancellationToken ct) =>
        _db.SocialAccounts
            .Where(sa => sa.Provider == SocialProvider.Instagram && sa.Handle.ToLower() == lowerHandle)
            .Select(sa => (Guid?)sa.InfluencerProfileId)
            .FirstOrDefaultAsync(ct);

    /// <summary>
    /// Loads an influencer profile by id (including avatar file, categories,
    /// and social accounts with their stats) and projects it onto the public
    /// summary DTO that the API and the frontend share.
    /// </summary>
    private async Task<InfluencerSummaryDto> Load(Guid id, CancellationToken ct)
    {
        var profile = await _db.InfluencerProfiles
            .Include(p => p.ProfilePictureFile)
            .Include(p => p.Categories)
            .Include(p => p.SocialAccounts).ThenInclude(sa => sa.Stats)
            .FirstAsync(p => p.Id == id, ct);

        return new InfluencerSummaryDto
        {
            Id = profile.Id,
            UserId = profile.UserId,
            FullName = profile.FullName,
            Bio = profile.Bio,
            Gender = profile.Gender,
            Country = profile.Country,
            City = profile.City,
            Languages = profile.Languages,
            Source = profile.Source,
            DateOfBirth = profile.DateOfBirth,
            ProfilePictureUrl = profile.ProfilePictureFile is null
                ? null
                : BuildUrl(profile.ProfilePictureFile),
            CategoryIds = profile.Categories.Select(c => c.CategoryId).ToList(),
            SocialAccounts = profile.SocialAccounts.Select(MapSocialAccount).ToList(),
        };
    }

    private static SocialAccountSummaryDto MapSocialAccount(SocialAccount account) => new()
    {
        Id = account.Id,
        Provider = account.Provider,
        Handle = account.Handle,
        IsPrimary = account.IsPrimary,
        FollowerCount = account.Stats?.FollowerCount,
        FollowingCount = account.Stats?.FollowingCount,
        PostCount = account.Stats?.PostCount,
        AverageLikes = account.Stats?.AverageLikes,
        AverageComments = account.Stats?.AverageComments,
        EngagementRate = account.Stats?.EngagementRate,
        LastSyncedAt = account.LastSyncedAt,
    };

    public async Task<InfluencerOutcome<InfluencerSummaryDto>> GetByUsernameAsync(string username, CancellationToken ct = default)
    {
        var handle = (username ?? string.Empty).Trim().TrimStart('@').ToLowerInvariant();
        if (string.IsNullOrEmpty(handle)) return new(false, "influencer.not_found", null);

        var profileId = await _db.SocialAccounts
            .Where(sa => sa.Handle.ToLower() == handle)
            .Where(sa => sa.InfluencerProfile != null && _db.InfluencerProfiles
                .Where(ListablePredicate())
                .Any(p => p.Id == sa.InfluencerProfileId))
            .Select(sa => (Guid?)sa.InfluencerProfileId)
            .FirstOrDefaultAsync(ct);

        if (profileId is null) return new(false, "influencer.not_found", null);
        return new(true, null, await Load(profileId.Value, ct));
    }

    /// <summary>
    /// Resolve a list of slugs (each is either a profile-id GUID or a social handle)
    /// and return the matching influencer summaries. Order preserves the input slugs;
    /// unresolved slugs are skipped.
    /// </summary>
    public async Task<IReadOnlyList<InfluencerSummaryDto>> CompareAsync(IEnumerable<string> slugs, CancellationToken ct = default)
    {
        var listable = _db.InfluencerProfiles.Where(ListablePredicate());
        var profileIds = new List<Guid>();
        foreach (var raw in slugs.Distinct())
        {
            if (Guid.TryParse(raw, out var id))
            {
                if (await listable.AnyAsync(p => p.Id == id, ct)) profileIds.Add(id);
                continue;
            }
            var handle = raw.Trim().TrimStart('@').ToLowerInvariant();
            var match = await _db.SocialAccounts
                .Where(sa => sa.Handle.ToLower() == handle)
                .Where(sa => listable.Any(p => p.Id == sa.InfluencerProfileId))
                .Select(sa => (Guid?)sa.InfluencerProfileId)
                .FirstOrDefaultAsync(ct);
            if (match is not null) profileIds.Add(match.Value);
        }

        var result = new List<InfluencerSummaryDto>();
        foreach (var pid in profileIds.Distinct()) result.Add(await Load(pid, ct));
        return result;
    }

    /// <summary>
    /// Cheap default ranking: highest follower count across any linked social account, ascending name as tiebreaker.
    /// </summary>
    public async Task<IReadOnlyList<InfluencerSummaryDto>> RecommendedAsync(int limit, CancellationToken ct = default)
    {
        if (limit <= 0) limit = 10;
        if (limit > 50) limit = 50;

        var ids = await _db.InfluencerProfiles
            .Where(ListablePredicate())
            .Select(p => new
            {
                p.Id,
                p.FullName,
                MaxFollowers = p.SocialAccounts.Where(sa => sa.Stats != null).Max(sa => (long?)sa.Stats!.FollowerCount) ?? 0L,
            })
            .OrderByDescending(x => x.MaxFollowers)
            .ThenBy(x => x.FullName)
            .Take(limit)
            .Select(x => x.Id)
            .ToListAsync(ct);

        var result = new List<InfluencerSummaryDto>();
        foreach (var id in ids) result.Add(await Load(id, ct));
        return result;
    }

    /// <summary>
    /// Recently joined / claimed profiles, falling back to recently-created
    /// stub rows so the FE always has something to show in the "New on Trendly"
    /// shelf even before any users have claimed their profile.
    /// </summary>
    public async Task<IReadOnlyList<InfluencerSummaryDto>> RecentAsync(int limit, CancellationToken ct = default)
    {
        if (limit <= 0) limit = 10;
        if (limit > 50) limit = 50;

        var ids = await _db.InfluencerProfiles
            .Where(ListablePredicate())
            .Select(p => new
            {
                p.Id,
                Recency = p.ClaimedAt ?? p.CreatedAt,
            })
            .OrderByDescending(x => x.Recency)
            .Take(limit)
            .Select(x => x.Id)
            .ToListAsync(ct);

        var result = new List<InfluencerSummaryDto>();
        foreach (var id in ids) result.Add(await Load(id, ct));
        return result;
    }

    public async Task<InfluencerOutcome<InfluencerDemographicsDto>> GetDemographicsAsync(string slug, CancellationToken ct = default)
    {
        Guid? profileId = null;
        if (Guid.TryParse(slug, out var id))
        {
            if (await _db.InfluencerProfiles.AnyAsync(p => p.Id == id, ct)) profileId = id;
        }
        if (profileId is null)
        {
            var handle = slug.Trim().TrimStart('@').ToLowerInvariant();
            profileId = await _db.SocialAccounts
                .Where(sa => sa.Handle.ToLower() == handle)
                .Select(sa => (Guid?)sa.InfluencerProfileId)
                .FirstOrDefaultAsync(ct);
        }
        if (profileId is null) return new(false, "influencer.not_found", null);

        // Aggregate demographics across all linked social accounts (simple average for now).
        var demo = await _db.SocialAccountDemographics
            .Where(d => _db.SocialAccounts.Any(sa => sa.Id == d.SocialAccountId && sa.InfluencerProfileId == profileId))
            .ToListAsync(ct);

        var dto = new InfluencerDemographicsDto
        {
            InfluencerProfileId = profileId.Value,
            AgeBuckets = AverageBuckets(demo.Select(d => d.AgeBuckets)),
            GenderBuckets = AverageBuckets(demo.Select(d => d.GenderBreakdown)),
            TopCountries = AverageBuckets(demo.Select(d => d.TopCountries)),
            TopCities = AverageBuckets(demo.Select(d => d.TopCities)),
            TopLanguages = AverageBuckets(demo.Select(d => d.TopLanguages)),
        };
        return new(true, null, dto);
    }

    private static List<DemographicBucketDto> AverageBuckets(IEnumerable<System.Text.Json.JsonDocument?> docs)
    {
        var totals = new Dictionary<string, decimal>(StringComparer.OrdinalIgnoreCase);
        var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

        foreach (var doc in docs)
        {
            if (doc is null) continue;
            foreach (var entry in doc.RootElement.EnumerateObject())
            {
                if (entry.Value.ValueKind != System.Text.Json.JsonValueKind.Number) continue;
                var pct = entry.Value.GetDecimal();
                totals[entry.Name] = (totals.TryGetValue(entry.Name, out var t) ? t : 0m) + pct;
                counts[entry.Name] = (counts.TryGetValue(entry.Name, out var c) ? c : 0) + 1;
            }
        }

        return totals
            .Select(kv => new DemographicBucketDto { Label = kv.Key, Percent = counts[kv.Key] > 0 ? kv.Value / counts[kv.Key] : 0m })
            .OrderByDescending(b => b.Percent)
            .ToList();
    }

    private string BuildUrl(Models.File f)
    {
        var request = _http.HttpContext?.Request;
        return request is null ? $"/api/v1/files/{f.Id}" : _files.BuildPublicUrl(request, f);
    }
}
