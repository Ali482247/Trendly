namespace Trendly.Options;

/// <summary>
/// Redis configuration. When <see cref="ConnectionString"/> is empty, the app
/// falls back to in-memory implementations of <c>ISocialCache</c> and
/// <c>ISocialQueue</c> so dev environments and tests don't require a running
/// Redis. In production set the connection string and Redis becomes the
/// shared source of truth for caches and per-platform seed queues.
/// </summary>
public class RedisOptions
{
    public const string SectionName = "Redis";

    /// <summary>
    /// StackExchange.Redis-compatible connection string (e.g. <c>localhost:6379</c>
    /// or <c>redis-host:6379,password=...,ssl=true</c>). Empty/null disables Redis.
    /// </summary>
    public string? ConnectionString { get; set; }

    /// <summary>
    /// Key prefix applied to every Redis key the app writes. Lets multiple
    /// environments share one Redis without colliding.
    /// </summary>
    public string InstanceName { get; set; } = "trendly:";

    /// <summary>Default TTL for cache entries that don't specify one.</summary>
    public int DefaultCacheTtlMinutes { get; set; } = 60;

    public bool IsEnabled => !string.IsNullOrWhiteSpace(ConnectionString);

    public TimeSpan DefaultCacheTtl => TimeSpan.FromMinutes(Math.Max(DefaultCacheTtlMinutes, 1));
}
