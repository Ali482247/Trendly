using System.ComponentModel.DataAnnotations;

namespace Trendly.Options;

/// <summary>
/// Controls the bulk-seed of discovered influencer profiles from a CSV catalog
/// and the cadence of the Business Discovery hydration worker.
///
/// Facebook Graph rate limit (Instagram Platform, applies to Business Discovery):
///   Calls within 24h = 4800 × Impressions   (rolling, per app + caller IG user)
/// Source: https://developers.facebook.com/docs/graph-api/overview/rate-limiting
///
/// Tier targets (one Business Discovery call per profile):
///   • Standard floor (1 impression / 24h):  4800/24h ≈ 200 calls/hour
///       BatchSize=10, BatchDelaySeconds=180  → 200/hour (~exactly at the cap)
///   • Enterprise (active caller, ≥24 impressions / 24h):  ≥4800 calls/hour
///       BatchSize=50, BatchDelaySeconds=45   → 4000/hour (~83 % headroom)
///
/// Defaults below are tuned for Enterprise: ~4000 calls/hour, hydrating a
/// 1000-row catalog in ~15 minutes. Cranking the batch size or shortening the
/// delay further trips Graph's rolling limit, which the discovery service
/// converts into a 15-minute circuit-breaker cooldown - net throughput drops.
/// Drop to Standard values (BatchSize=10, BatchDelaySeconds=180) when the
/// caller IG account has near-zero impressions or the app is still on the
/// Standard tier.
/// </summary>
public class InfluencerSeedOptions
{
    public const string SectionName = "Seed:Influencers";

    /// <summary>If false, no seeding and no sync runs (useful for migrations and tests).</summary>
    public bool Enabled { get; set; } = true;

    /// <summary>
    /// Path to the CSV catalog. The header row names each platform column
    /// (case-insensitive, mapped to <c>SocialProvider</c>). Resolved relative
    /// to the host's content root when not absolute.
    /// </summary>
    [Required]
    public string CatalogPath { get; set; } = "Seeder/influencers.csv";

    /// <summary>How many rows the worker processes per tick.</summary>
    [Range(1, 1000)]
    public int BatchSize { get; set; } = 50;

    /// <summary>Delay between batches.</summary>
    [Range(1, 3600)]
    public int BatchDelaySeconds { get; set; } = 45;

    /// <summary>How long after the last sync a row is considered stale and re-fetched.</summary>
    [Range(1, 90)]
    public int StaleDays { get; set; } = 7;

    /// <summary>Sleep between full passes when no rows are stale.</summary>
    [Range(1, 30)]
    public int IdleDays { get; set; } = 7;

    /// <summary>
    /// Number of times the worker re-queues a handle after a transient
    /// discovery failure (network/timeout/429/5xx/auth) before dropping it.
    /// A handle that hits the limit is removed from the queue without a DB
    /// row - operators see a single Warning log line so they can investigate.
    /// </summary>
    [Range(1, 50)]
    public int MaxRetryAttempts { get; set; } = 3;
}
