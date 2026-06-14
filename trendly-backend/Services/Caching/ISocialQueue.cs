using Trendly.Models;

namespace Trendly.Services.Caching;

/// <summary>
/// Per-platform work queue. Each <see cref="SocialProvider"/> gets its own
/// FIFO queue (Redis list when enabled; an in-memory channel otherwise).
///
/// Used for "to-be-processed" handles surfaced by the seeder so multiple
/// worker instances can compete for items, and so adding a new platform
/// (YouTube, TikTok, …) requires no schema change - just a new key namespace.
///
/// Values stored on the queue are short strings (a handle or an opaque job
/// payload). Callers serialize/deserialize their own structured data.
/// </summary>
public interface ISocialQueue
{
    /// <summary>Pushes <paramref name="value"/> onto the tail of the queue.</summary>
    Task EnqueueAsync(SocialProvider provider, string value, CancellationToken ct = default);

    /// <summary>Pushes a batch onto the queue in one round-trip when supported.</summary>
    Task EnqueueManyAsync(SocialProvider provider, IEnumerable<string> values, CancellationToken ct = default);

    /// <summary>Pops one value from the head of the queue. Returns null when empty.</summary>
    Task<string?> DequeueAsync(SocialProvider provider, CancellationToken ct = default);

    /// <summary>
    /// Re-pushes a previously-dequeued <paramref name="value"/> after a transient
    /// failure. Increments the per-value attempt counter; once it reaches
    /// <paramref name="maxAttempts"/> the value is dropped instead of pushed.
    /// Returns <c>true</c> when the value was re-queued, <c>false</c> when the
    /// retry budget was exhausted (caller should give up).
    /// </summary>
    Task<bool> RequeueAsync(SocialProvider provider, string value, int maxAttempts, CancellationToken ct = default);

    /// <summary>Resets the attempt counter for a value (call on terminal success/permanent-drop).</summary>
    Task ClearAttemptsAsync(SocialProvider provider, string value, CancellationToken ct = default);

    /// <summary>Current depth of the queue (best-effort; may race).</summary>
    Task<long> CountAsync(SocialProvider provider, CancellationToken ct = default);
}
