namespace Trendly.Services.Social;

/// <summary>
/// Outcome of a single Business Discovery call. Lets the worker decide
/// whether to ack the handle (drop from queue), retry it later, or stop
/// retrying it forever.
/// </summary>
public enum DiscoveryOutcome
{
    /// <summary>Discovery returned a usable payload - caller should persist/update.</summary>
    Ok,

    /// <summary>
    /// Network error, timeout, 401/403 (token issue), 429, or 5xx. The handle
    /// is fine in principle; just couldn't fetch right now. Caller should
    /// re-queue / leave the row alone.
    /// </summary>
    Transient,

    /// <summary>
    /// FB says the handle isn't usable: doesn't exist, not a Business
    /// account, private, or any other 4xx that won't resolve by retrying.
    /// Caller should drop the handle from the queue and not write to DB.
    /// </summary>
    Permanent,
}

/// <summary>
/// Pulls a single Instagram profile from the Business Discovery Graph API.
/// Returns an <see cref="DiscoveryOutcome"/>-tagged response so callers can
/// distinguish retryable failures from terminal ones.
/// </summary>
public interface IInstagramDiscoveryService
{
    Task<DiscoveryResponse> PullByUsernameAsync(string username, CancellationToken ct = default);

    /// <summary>
    /// True when the active token + caller IG user id have been resolved (DB or config).
    /// The worker uses this to short-circuit a batch when there's nothing to call.
    /// </summary>
    Task<bool> HasCredentialsAsync(CancellationToken ct = default);
}

public record DiscoveryResponse(DiscoveryOutcome Outcome, InstagramDiscoveryResult? Data, string? Reason)
{
    public static DiscoveryResponse Ok(InstagramDiscoveryResult data) => new(DiscoveryOutcome.Ok, data, null);
    public static DiscoveryResponse Transient(string reason) => new(DiscoveryOutcome.Transient, null, reason);
    public static DiscoveryResponse Permanent(string reason) => new(DiscoveryOutcome.Permanent, null, reason);
}

public record InstagramDiscoveryResult(
    string? ExternalId,
    string? Username,
    string? FullName,
    string? Biography,
    string? ProfilePictureUrl,
    long? FollowersCount,
    long? FollowsCount,
    long? MediaCount,
    long? AverageLikes,
    long? AverageComments,
    int? SampledMediaCount);
