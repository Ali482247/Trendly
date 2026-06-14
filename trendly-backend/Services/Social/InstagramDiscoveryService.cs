using System.Net;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Trendly.Data;
using Trendly.Models;
using Trendly.Services.Caching;

namespace Trendly.Services.Social;

/// <summary>
/// Pulls profile data via Facebook Graph "Business Discovery". The credential
/// lives in the <see cref="ServiceCredential"/> table (provider
/// <c>FacebookDiscovery</c>, purpose <c>Discovery</c>; Notes is JSON
/// <c>{ "callerIgUserId": "..." }</c>). Configuration values bootstrap that
/// row at startup; after that the DB is authoritative so manual rotation and
/// OAuth refresh stick across restarts.
///
/// Token-broken handling: when Graph returns 401/403 we open a circuit
/// breaker (stored in <see cref="ISocialCache"/>, shared across instances).
/// While the circuit is open, <see cref="HasCredentialsAsync"/> returns false
/// and <see cref="PullByUsernameAsync"/> returns Transient without making
/// the request. This stops the worker from hammering Graph (and burning
/// quota) once we know the credentials are bad.
/// </summary>
public class InstagramDiscoveryService : IInstagramDiscoveryService
{
    private const string CacheTopicResults = "discovery";
    private const string CacheTopicBreaker = "circuit_breaker";
    private const string BreakerKey = "auth_failure";

    private static readonly TimeSpan ResultCacheTtl = TimeSpan.FromMinutes(60);
    private static readonly TimeSpan BreakerCooldown = TimeSpan.FromMinutes(15);
    private static readonly TimeSpan DiscoveryTimeout = TimeSpan.FromSeconds(10);

    private readonly ApplicationDbContext _db;
    private readonly IHttpClientFactory _http;
    private readonly IConfiguration _config;
    private readonly ISocialCache _cache;
    private readonly ILogger<InstagramDiscoveryService> _logger;

    private bool _credentialsResolved;
    private DiscoveryCredentials? _credentials;

    public InstagramDiscoveryService(
        ApplicationDbContext db,
        IHttpClientFactory http,
        IConfiguration config,
        ISocialCache cache,
        ILogger<InstagramDiscoveryService> logger)
    {
        _db = db;
        _http = http;
        _config = config;
        _cache = cache;
        _logger = logger;
    }

    public async Task<bool> HasCredentialsAsync(CancellationToken ct = default)
    {
        if (await IsCircuitOpenAsync(ct)) return false;
        var creds = await ResolveCredentialsAsync(ct);
        return creds is not null;
    }

    public async Task<DiscoveryResponse> PullByUsernameAsync(string username, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(username)) return DiscoveryResponse.Permanent("empty handle");
        var handle = username.Trim().TrimStart('@').ToLowerInvariant();

        var cached = await _cache.GetAsync<InstagramDiscoveryResult>(SocialProvider.Instagram, CacheTopicResults, handle, ct);
        if (cached is not null) return DiscoveryResponse.Ok(cached);

        if (await IsCircuitOpenAsync(ct)) return DiscoveryResponse.Transient("circuit breaker open");

        var creds = await ResolveCredentialsAsync(ct);
        if (creds is null) return DiscoveryResponse.Transient("no credentials");

        var url = BuildDiscoveryUrl(creds, handle);

        try
        {
            using var response = await SendDiscoveryAsync(url, ct);
            var content = await response.Content.ReadAsStringAsync(ct);

            if (!response.IsSuccessStatusCode)
            {
                return await ClassifyErrorAsync(handle, response.StatusCode, content, ct);
            }

            var result = ParseDiscoveryPayload(handle, content);
            if (result is null)
            {
                // 200 OK but FB returned no business_discovery node - handle isn't a
                // valid IG Business account or doesn't exist. Permanent.
                _logger.LogDebug("Instagram discovery @{Handle}: 200 with no business_discovery node", handle);
                return DiscoveryResponse.Permanent("no business_discovery node");
            }

            await _cache.SetAsync(SocialProvider.Instagram, CacheTopicResults, handle, result, ResultCacheTtl, ct);
            return DiscoveryResponse.Ok(result);
        }
        catch (OperationCanceledException) { throw; }
        catch (Exception ex)
        {
            _logger.LogDebug(ex, "Instagram discovery @{Handle} threw", handle);
            return DiscoveryResponse.Transient($"network: {ex.GetType().Name}");
        }
    }

    private string BuildDiscoveryUrl(DiscoveryCredentials creds, string handle)
    {
        var apiVersion = _config["Instagram:ApiVersion"] ?? "v25.0";
        // Pull last 3 media items so we can compute average likes/comments alongside the
        // profile-level counts. Business Discovery permits a single nested edge per call.
        var fields =
            $"business_discovery.username({handle})" +
            "{username,name,id,profile_picture_url,biography,follows_count,followers_count,media_count," +
            "media.limit(3){like_count,comments_count}}";
        return $"https://graph.facebook.com/{apiVersion}/{creds.CallerIgUserId}?fields={fields}&access_token={creds.AccessToken}";
    }

    private async Task<HttpResponseMessage> SendDiscoveryAsync(string url, CancellationToken ct)
    {
        var client = _http.CreateClient();
        client.Timeout = DiscoveryTimeout;
        return await client.GetAsync(url, ct);
    }

    /// <summary>
    /// Maps Graph error responses to <see cref="DiscoveryOutcome"/>:
    /// <list type="bullet">
    /// <item><b>401/403</b> - token is bad. Trips the circuit breaker. Transient.</item>
    /// <item><b>400</b> - usually "target handle is not a business account" or
    ///   "doesn't exist". Permanent.</item>
    /// <item><b>404</b> - handle not found. Permanent.</item>
    /// <item><b>429 / 5xx</b> - transient rate-limit or upstream issue.</item>
    /// </list>
    /// </summary>
    private async Task<DiscoveryResponse> ClassifyErrorAsync(string handle, HttpStatusCode status, string body, CancellationToken ct)
    {
        var snippet = Snip(body);
        var code = (int)status;

        if (status is HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden)
        {
            await TripCircuitAsync(ct);
            _logger.LogWarning(
                "Instagram discovery rejected by Graph - token/permission failure ({Status}). " +
                "Pausing Business Discovery for {Cooldown}. Fix: rotate the FacebookDiscovery " +
                "ServiceCredential or run the OAuth flow. Body: {Body}",
                code, BreakerCooldown, snippet);
            return DiscoveryResponse.Transient($"auth {code}");
        }

        if (status == HttpStatusCode.TooManyRequests || (int)status >= 500)
        {
            _logger.LogWarning(
                "Instagram discovery transient failure for @{Handle}: HTTP {Status}. Body: {Body}",
                handle, code, snippet);
            return DiscoveryResponse.Transient($"http {code}");
        }

        // 400 / 404 / other 4xx - almost always a per-handle problem (not a
        // business account, handle doesn't exist, region-blocked). Treat as
        // Permanent so the worker drops the handle instead of looping.
        _logger.LogDebug(
            "Instagram discovery @{Handle} → HTTP {Status}: {Body}",
            handle, code, snippet);
        return DiscoveryResponse.Permanent($"http {code}");
    }

    private InstagramDiscoveryResult? ParseDiscoveryPayload(string handle, string content)
    {
        using var doc = JsonDocument.Parse(content);
        if (!doc.RootElement.TryGetProperty("business_discovery", out var data)) return null;

        var (averageLikes, averageComments, sampledMediaCount) = ParseRecentMediaAverages(data);

        return new InstagramDiscoveryResult(
            ExternalId: GetStr(data, "id"),
            Username: GetStr(data, "username") ?? handle,
            FullName: GetStr(data, "name"),
            Biography: GetStr(data, "biography"),
            ProfilePictureUrl: GetStr(data, "profile_picture_url"),
            FollowersCount: GetLong(data, "followers_count"),
            FollowsCount: GetLong(data, "follows_count"),
            MediaCount: GetLong(data, "media_count"),
            AverageLikes: averageLikes,
            AverageComments: averageComments,
            SampledMediaCount: sampledMediaCount);
    }

    private async Task<bool> IsCircuitOpenAsync(CancellationToken ct)
    {
        var trippedAt = await _cache.GetAsync<DateTime?>(SocialProvider.Instagram, CacheTopicBreaker, BreakerKey, ct);
        return trippedAt is not null && DateTime.UtcNow < trippedAt.Value + BreakerCooldown;
    }

    private async Task TripCircuitAsync(CancellationToken ct)
    {
        await _cache.SetAsync<DateTime?>(
            SocialProvider.Instagram, CacheTopicBreaker, BreakerKey,
            DateTime.UtcNow, BreakerCooldown, ct);
    }

    private async Task<DiscoveryCredentials?> ResolveCredentialsAsync(CancellationToken ct)
    {
        if (_credentialsResolved) return _credentials;
        _credentialsResolved = true;

        var credential = await _db.ServiceCredentials
            .Where(c => c.Provider == Trendly.Models.ServiceProvider.FacebookDiscovery
                        && c.Purpose == ServicePurpose.Discovery
                        && c.IsActive)
            .OrderByDescending(c => c.UpdatedAt)
            .FirstOrDefaultAsync(ct);

        var token = credential?.AccessToken;
        var callerId = ResolveCallerIgUserId(credential);

        if (string.IsNullOrEmpty(token) || string.IsNullOrEmpty(callerId))
        {
            _logger.LogWarning(
                "Instagram discovery skipped - no active ServiceCredential row " +
                "(provider=FacebookDiscovery, purpose=Discovery) with a token + " +
                "Notes JSON {{\"callerIgUserId\":\"...\"}}. " +
                "Configure Instagram:DiscoveryToken + Instagram:CallerIgUserId in " +
                "appsettings/.env to bootstrap, or run the social OAuth flow.");
            _credentials = null;
            return null;
        }

        if (credential!.ExpiresAt is { } expiry && expiry < DateTime.UtcNow)
        {
            _logger.LogWarning(
                "Instagram discovery skipped - ServiceCredential {Id} expired at {ExpiresAt}. " +
                "Run the social OAuth flow to rotate it.",
                credential.Id, expiry);
            _credentials = null;
            return null;
        }

        _credentials = new DiscoveryCredentials(token, callerId);
        return _credentials;
    }

    private static string? ResolveCallerIgUserId(ServiceCredential? credential)
    {
        if (credential is null || string.IsNullOrWhiteSpace(credential.Notes)) return null;
        try
        {
            using var doc = JsonDocument.Parse(credential.Notes);
            return doc.RootElement.TryGetProperty("callerIgUserId", out var v) ? v.GetString() : null;
        }
        catch
        {
            return null;
        }
    }

    private static string? GetStr(JsonElement el, string name) =>
        el.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;

    private static long? GetLong(JsonElement el, string name) =>
        el.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetInt64() : null;

    /// <summary>
    /// Walks the nested <c>media.data</c> array (most recent N posts) and returns
    /// integer averages of <c>like_count</c> and <c>comments_count</c>, plus the
    /// sample size. Posts missing a metric simply don't contribute to that
    /// metric's average. Returns all-nulls when the response has no media node.
    /// </summary>
    private static (long? AverageLikes, long? AverageComments, int? SampledMediaCount)
        ParseRecentMediaAverages(JsonElement businessDiscovery)
    {
        if (!businessDiscovery.TryGetProperty("media", out var mediaEdge)) return (null, null, null);
        if (!mediaEdge.TryGetProperty("data", out var posts) || posts.ValueKind != JsonValueKind.Array)
        {
            return (null, null, null);
        }

        long likesTotal = 0, commentsTotal = 0;
        int postsWithLikes = 0, postsWithComments = 0;

        foreach (var post in posts.EnumerateArray())
        {
            if (GetLong(post, "like_count") is { } likes)
            {
                likesTotal += likes;
                postsWithLikes++;
            }
            if (GetLong(post, "comments_count") is { } comments)
            {
                commentsTotal += comments;
                postsWithComments++;
            }
        }

        long? averageLikes = postsWithLikes > 0 ? likesTotal / postsWithLikes : null;
        long? averageComments = postsWithComments > 0 ? commentsTotal / postsWithComments : null;
        return (averageLikes, averageComments, posts.GetArrayLength());
    }

    private static string Snip(string s) => s.Length <= 400 ? s : s[..400] + "…";

    private record DiscoveryCredentials(string AccessToken, string CallerIgUserId);
}
