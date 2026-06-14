using Trendly.Models;

namespace Trendly.Services.Caching;

/// <summary>
/// Provider-aware cache. Every key is namespaced by <see cref="SocialProvider"/>
/// so the same logical key (e.g. a username) cannot collide across platforms,
/// and so entries can be operated on per-platform (e.g. invalidate all Instagram
/// caches without touching YouTube).
///
/// The Redis-backed implementation uses keys shaped like
/// <c>trendly:cache:instagram:profile:{handle}</c>. The in-memory fallback
/// uses the same logical namespacing so swapping implementations is safe.
///
/// Values are JSON-serialized. <c>null</c> from <see cref="GetAsync{T}"/>
/// always means "miss" - there is no separate "stored null" sentinel.
/// </summary>
public interface ISocialCache
{
    Task<T?> GetAsync<T>(SocialProvider provider, string topic, string key, CancellationToken ct = default);

    Task SetAsync<T>(SocialProvider provider, string topic, string key, T value, TimeSpan? ttl = null, CancellationToken ct = default);

    Task RemoveAsync(SocialProvider provider, string topic, string key, CancellationToken ct = default);
}
