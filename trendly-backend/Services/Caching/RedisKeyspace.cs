using Trendly.Models;

namespace Trendly.Services.Caching;

/// <summary>
/// Centralizes the Redis key naming convention so cache and queue
/// implementations stay aligned. The shape is:
///
/// <code>
/// {instance}cache:{provider}:{topic}:{key}     ← cache entries
/// {instance}queue:{provider}                   ← per-provider seed queue
/// {instance}queue:{provider}:attempts          ← per-handle retry counter (Redis hash)
/// </code>
///
/// Keeping this in one place means adding a new platform (YouTube, TikTok,
/// …) is just a new <see cref="SocialProvider"/> enum value - no new keys
/// to invent, no risk of typos diverging across services.
/// </summary>
internal static class RedisKeyspace
{
    public static string Cache(string instance, SocialProvider provider, string topic, string key) =>
        $"{instance}cache:{Slug(provider)}:{topic}:{key}";

    public static string Queue(string instance, SocialProvider provider) =>
        $"{instance}queue:{Slug(provider)}";

    public static string QueueAttempts(string instance, SocialProvider provider) =>
        $"{instance}queue:{Slug(provider)}:attempts";

    private static string Slug(SocialProvider provider) => provider.ToString().ToLowerInvariant();
}
