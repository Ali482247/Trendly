using System.Collections.Concurrent;
using System.Text.Json;
using Microsoft.Extensions.Options;
using Trendly.Models;
using Trendly.Options;

namespace Trendly.Services.Caching;

/// <summary>
/// Fallback <see cref="ISocialCache"/> for environments without Redis.
/// Process-local; not safe across instances. Uses the same logical
/// (provider/topic/key) namespace as the Redis impl so swapping is a
/// drop-in operation.
/// </summary>
public class InMemorySocialCache : ISocialCache
{
    private readonly ConcurrentDictionary<string, Entry> _store = new();
    private readonly RedisOptions _options;

    public InMemorySocialCache(IOptions<RedisOptions> options)
    {
        _options = options.Value;
    }

    public Task<T?> GetAsync<T>(SocialProvider provider, string topic, string key, CancellationToken ct = default)
    {
        var compoundKey = BuildKey(provider, topic, key);
        if (!_store.TryGetValue(compoundKey, out var entry)) return Task.FromResult<T?>(default);
        if (entry.IsExpired)
        {
            _store.TryRemove(compoundKey, out _);
            return Task.FromResult<T?>(default);
        }
        var value = JsonSerializer.Deserialize<T>(entry.Json);
        return Task.FromResult(value);
    }

    public Task SetAsync<T>(SocialProvider provider, string topic, string key, T value, TimeSpan? ttl = null, CancellationToken ct = default)
    {
        var compoundKey = BuildKey(provider, topic, key);
        var json = JsonSerializer.Serialize(value);
        var expiresAt = DateTime.UtcNow + (ttl ?? _options.DefaultCacheTtl);
        _store[compoundKey] = new Entry(json, expiresAt);
        return Task.CompletedTask;
    }

    public Task RemoveAsync(SocialProvider provider, string topic, string key, CancellationToken ct = default)
    {
        _store.TryRemove(BuildKey(provider, topic, key), out _);
        return Task.CompletedTask;
    }

    private static string BuildKey(SocialProvider provider, string topic, string key) =>
        $"{provider}:{topic}:{key}";

    private sealed record Entry(string Json, DateTime ExpiresAt)
    {
        public bool IsExpired => DateTime.UtcNow >= ExpiresAt;
    }
}
