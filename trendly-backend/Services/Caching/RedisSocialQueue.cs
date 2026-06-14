using Microsoft.Extensions.Options;
using StackExchange.Redis;
using Trendly.Models;
using Trendly.Options;

namespace Trendly.Services.Caching;

/// <summary>
/// Redis list-backed <see cref="ISocialQueue"/>. Producers <c>RPUSH</c> handles
/// onto the per-provider list; consumers <c>LPOP</c> them off - a simple,
/// horizontally scalable FIFO. Multiple worker instances can compete for items
/// without coordination.
/// </summary>
public class RedisSocialQueue : ISocialQueue
{
    private readonly IConnectionMultiplexer _redis;
    private readonly RedisOptions _options;
    private readonly ILogger<RedisSocialQueue> _logger;

    public RedisSocialQueue(
        IConnectionMultiplexer redis,
        IOptions<RedisOptions> options,
        ILogger<RedisSocialQueue> logger)
    {
        _redis = redis;
        _options = options.Value;
        _logger = logger;
    }

    public async Task EnqueueAsync(SocialProvider provider, string value, CancellationToken ct = default)
    {
        try
        {
            await _redis.GetDatabase().ListRightPushAsync(BuildKey(provider), value);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Redis RPUSH failed for {Provider}", provider);
        }
    }

    public async Task EnqueueManyAsync(SocialProvider provider, IEnumerable<string> values, CancellationToken ct = default)
    {
        var payload = values
            .Where(v => !string.IsNullOrWhiteSpace(v))
            .Select(v => (RedisValue)v)
            .ToArray();
        if (payload.Length == 0) return;

        try
        {
            await _redis.GetDatabase().ListRightPushAsync(BuildKey(provider), payload);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Redis bulk RPUSH failed for {Provider} ({Count} items)", provider, payload.Length);
        }
    }

    public async Task<string?> DequeueAsync(SocialProvider provider, CancellationToken ct = default)
    {
        try
        {
            var value = await _redis.GetDatabase().ListLeftPopAsync(BuildKey(provider));
            return value.IsNullOrEmpty ? null : value.ToString();
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Redis LPOP failed for {Provider}", provider);
            return null;
        }
    }

    public async Task<bool> RequeueAsync(SocialProvider provider, string value, int maxAttempts, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(value)) return false;
        try
        {
            var db = _redis.GetDatabase();
            var attempts = await db.HashIncrementAsync(BuildAttemptsKey(provider), value);
            if (attempts >= maxAttempts)
            {
                await db.HashDeleteAsync(BuildAttemptsKey(provider), value);
                return false;
            }
            await db.ListRightPushAsync(BuildKey(provider), value);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Redis Requeue failed for {Provider} '{Value}'", provider, value);
            return false;
        }
    }

    public async Task ClearAttemptsAsync(SocialProvider provider, string value, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(value)) return;
        try
        {
            await _redis.GetDatabase().HashDeleteAsync(BuildAttemptsKey(provider), value);
        }
        catch (Exception ex)
        {
            _logger.LogDebug(ex, "Redis HDEL attempts failed for {Provider} '{Value}'", provider, value);
        }
    }

    public async Task<long> CountAsync(SocialProvider provider, CancellationToken ct = default)
    {
        try
        {
            return await _redis.GetDatabase().ListLengthAsync(BuildKey(provider));
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Redis LLEN failed for {Provider}", provider);
            return 0;
        }
    }

    private string BuildKey(SocialProvider provider) =>
        RedisKeyspace.Queue(_options.InstanceName, provider);

    private string BuildAttemptsKey(SocialProvider provider) =>
        RedisKeyspace.QueueAttempts(_options.InstanceName, provider);
}
