using System.Text.Json;
using Microsoft.Extensions.Options;
using StackExchange.Redis;
using Trendly.Models;
using Trendly.Options;

namespace Trendly.Services.Caching;

/// <summary>
/// Redis-backed <see cref="ISocialCache"/>. Values are JSON-serialized.
/// Logs and swallows transient connection errors so a Redis outage degrades
/// to "always miss" instead of taking the request down.
/// </summary>
public class RedisSocialCache : ISocialCache
{
    private readonly IConnectionMultiplexer _redis;
    private readonly RedisOptions _options;
    private readonly ILogger<RedisSocialCache> _logger;

    public RedisSocialCache(
        IConnectionMultiplexer redis,
        IOptions<RedisOptions> options,
        ILogger<RedisSocialCache> logger)
    {
        _redis = redis;
        _options = options.Value;
        _logger = logger;
    }

    public async Task<T?> GetAsync<T>(SocialProvider provider, string topic, string key, CancellationToken ct = default)
    {
        try
        {
            var db = _redis.GetDatabase();
            var raw = await db.StringGetAsync(BuildKey(provider, topic, key));
            if (raw.IsNullOrEmpty) return default;
            return JsonSerializer.Deserialize<T>(raw.ToString());
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Redis GET failed for {Provider}/{Topic}/{Key}", provider, topic, key);
            return default;
        }
    }

    public async Task SetAsync<T>(SocialProvider provider, string topic, string key, T value, TimeSpan? ttl = null, CancellationToken ct = default)
    {
        try
        {
            var db = _redis.GetDatabase();
            var json = JsonSerializer.Serialize(value);
            await db.StringSetAsync(BuildKey(provider, topic, key), json, ttl ?? _options.DefaultCacheTtl);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Redis SET failed for {Provider}/{Topic}/{Key}", provider, topic, key);
        }
    }

    public async Task RemoveAsync(SocialProvider provider, string topic, string key, CancellationToken ct = default)
    {
        try
        {
            var db = _redis.GetDatabase();
            await db.KeyDeleteAsync(BuildKey(provider, topic, key));
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Redis DEL failed for {Provider}/{Topic}/{Key}", provider, topic, key);
        }
    }

    private string BuildKey(SocialProvider provider, string topic, string key) =>
        RedisKeyspace.Cache(_options.InstanceName, provider, topic, key);
}
