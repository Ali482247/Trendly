using System.Collections.Concurrent;
using Trendly.Models;

namespace Trendly.Services.Caching;

/// <summary>
/// Fallback <see cref="ISocialQueue"/> backed by per-provider concurrent
/// queues. Process-local - fine for dev/test, not for multi-instance prod.
/// </summary>
public class InMemorySocialQueue : ISocialQueue
{
    private readonly ConcurrentDictionary<SocialProvider, ConcurrentQueue<string>> _queues = new();
    private readonly ConcurrentDictionary<SocialProvider, ConcurrentDictionary<string, int>> _attempts = new();

    public Task EnqueueAsync(SocialProvider provider, string value, CancellationToken ct = default)
    {
        if (!string.IsNullOrWhiteSpace(value))
        {
            QueueFor(provider).Enqueue(value);
        }
        return Task.CompletedTask;
    }

    public Task EnqueueManyAsync(SocialProvider provider, IEnumerable<string> values, CancellationToken ct = default)
    {
        var queue = QueueFor(provider);
        foreach (var v in values)
        {
            if (!string.IsNullOrWhiteSpace(v)) queue.Enqueue(v);
        }
        return Task.CompletedTask;
    }

    public Task<string?> DequeueAsync(SocialProvider provider, CancellationToken ct = default)
    {
        return Task.FromResult(QueueFor(provider).TryDequeue(out var value) ? value : null);
    }

    public Task<bool> RequeueAsync(SocialProvider provider, string value, int maxAttempts, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(value)) return Task.FromResult(false);
        var counter = AttemptsFor(provider);
        var attempts = counter.AddOrUpdate(value, 1, (_, prev) => prev + 1);
        if (attempts >= maxAttempts)
        {
            counter.TryRemove(value, out _);
            return Task.FromResult(false);
        }
        QueueFor(provider).Enqueue(value);
        return Task.FromResult(true);
    }

    public Task ClearAttemptsAsync(SocialProvider provider, string value, CancellationToken ct = default)
    {
        if (!string.IsNullOrWhiteSpace(value))
        {
            AttemptsFor(provider).TryRemove(value, out _);
        }
        return Task.CompletedTask;
    }

    public Task<long> CountAsync(SocialProvider provider, CancellationToken ct = default)
    {
        return Task.FromResult((long)QueueFor(provider).Count);
    }

    private ConcurrentQueue<string> QueueFor(SocialProvider provider) =>
        _queues.GetOrAdd(provider, _ => new ConcurrentQueue<string>());

    private ConcurrentDictionary<string, int> AttemptsFor(SocialProvider provider) =>
        _attempts.GetOrAdd(provider, _ => new ConcurrentDictionary<string, int>());
}
