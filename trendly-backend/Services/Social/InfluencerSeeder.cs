using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Trendly.Models;
using Trendly.Options;
using Trendly.Services.Caching;
using IoFile = System.IO.File;

namespace Trendly.Services.Social;

/// <summary>
/// One-shot startup seeder: reads a CSV catalog where each header column names
/// a <see cref="SocialProvider"/> (case-insensitive) and each row is one
/// influencer with optional handles per platform. For each non-empty cell,
/// it checks whether a <see cref="Models.SocialAccount"/> with that
/// (provider, handle) already exists; if not, it pushes the handle onto the
/// per-platform <see cref="ISocialQueue"/>. The discovery worker drains the
/// queue and creates real DB rows only when Business Discovery succeeds -
/// so the DB never holds a "pending" placeholder we couldn't resolve.
///
/// Example CSV:
/// <code>
/// instagram,youtube
/// s_bakieva,
/// leo_17s,leo17channel
/// </code>
/// </summary>
public interface IInfluencerSeeder
{
    /// <summary>Returns the number of handles enqueued this run (0 means everything was already seeded).</summary>
    Task<int> SeedAsync(CancellationToken ct = default);
}

public class InfluencerSeeder : IInfluencerSeeder
{
    private readonly Trendly.Data.ApplicationDbContext _db;
    private readonly IOptionsMonitor<InfluencerSeedOptions> _options;
    private readonly ISocialQueue _queue;
    private readonly IWebHostEnvironment _env;
    private readonly ILogger<InfluencerSeeder> _logger;

    public InfluencerSeeder(
        Trendly.Data.ApplicationDbContext db,
        IOptionsMonitor<InfluencerSeedOptions> options,
        ISocialQueue queue,
        IWebHostEnvironment env,
        ILogger<InfluencerSeeder> logger)
    {
        _db = db;
        _options = options;
        _queue = queue;
        _env = env;
        _logger = logger;
    }

    public async Task<int> SeedAsync(CancellationToken ct = default)
    {
        var opts = _options.CurrentValue;
        if (!opts.Enabled)
        {
            _logger.LogInformation("Influencer seed disabled by config; skipping.");
            return 0;
        }

        var path = ResolvePath(opts.CatalogPath);
        if (!IoFile.Exists(path))
        {
            _logger.LogWarning("Influencer seed file not found at {Path}; skipping.", path);
            return 0;
        }

        var rows = await ParseCatalogAsync(path, ct);
        if (rows.Count == 0)
        {
            _logger.LogInformation("Influencer seed file has no usable rows.");
            return 0;
        }

        var existingByProvider = await LoadExistingHandlesAsync(rows, ct);

        var queueByProvider = new Dictionary<SocialProvider, List<string>>();
        var enqueued = 0;

        foreach (var row in rows)
        {
            ct.ThrowIfCancellationRequested();
            foreach (var (provider, handle) in row.Handles)
            {
                if (existingByProvider.TryGetValue(provider, out var existing) && existing.Contains(handle))
                {
                    continue;
                }

                if (!queueByProvider.TryGetValue(provider, out var bucket))
                {
                    bucket = new List<string>();
                    queueByProvider[provider] = bucket;
                }
                bucket.Add(handle);

                // Also reflect the enqueue in the in-memory set so a duplicate
                // entry in the same CSV (e.g. "leo_17s" listed twice) is only
                // pushed once.
                if (!existingByProvider.TryGetValue(provider, out var seen))
                {
                    seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                    existingByProvider[provider] = seen;
                }
                seen.Add(handle);
                enqueued++;
            }
        }

        foreach (var (provider, handles) in queueByProvider)
        {
            await _queue.EnqueueManyAsync(provider, handles, ct);
        }

        _logger.LogInformation(
            "Influencer seed: enqueued {Enqueued} new handle(s) across {Rows} catalog row(s).",
            enqueued, rows.Count);
        return enqueued;
    }

    /// <summary>
    /// Reads the CSV and yields one <see cref="CatalogRow"/> per non-blank line.
    /// Header parsing is case-insensitive and silently skips columns whose name
    /// doesn't match a <see cref="SocialProvider"/> - this lets ops add columns
    /// (notes, source URL, …) without a code change.
    /// </summary>
    private async Task<List<CatalogRow>> ParseCatalogAsync(string path, CancellationToken ct)
    {
        var lines = await IoFile.ReadAllLinesAsync(path, ct);
        if (lines.Length < 2) return new();

        var providers = ParseHeader(lines[0]);
        if (providers.Count == 0)
        {
            _logger.LogWarning("Influencer seed CSV header has no recognized provider columns: {Header}", lines[0]);
            return new();
        }

        var rows = new List<CatalogRow>(lines.Length - 1);
        for (var i = 1; i < lines.Length; i++)
        {
            var raw = lines[i];
            if (string.IsNullOrWhiteSpace(raw) || raw.TrimStart().StartsWith('#')) continue;

            var cells = SplitCsvLine(raw);
            var handles = new Dictionary<SocialProvider, string>();

            for (var col = 0; col < providers.Count && col < cells.Length; col++)
            {
                var provider = providers[col];
                if (provider is null) continue;

                var handle = NormalizeHandle(cells[col]);
                if (string.IsNullOrEmpty(handle)) continue;

                handles[provider.Value] = handle;
            }

            if (handles.Count > 0) rows.Add(new CatalogRow(handles));
        }
        return rows;
    }

    private static List<SocialProvider?> ParseHeader(string headerLine)
    {
        return SplitCsvLine(headerLine)
            .Select(cell => Enum.TryParse<SocialProvider>(cell.Trim(), ignoreCase: true, out var provider)
                ? (SocialProvider?)provider
                : null)
            .ToList();
    }

    /// <summary>Lightweight CSV split: trims cells, no quoted-comma support (handles don't contain commas).</summary>
    private static string[] SplitCsvLine(string line) =>
        line.Split(',').Select(c => c.Trim()).ToArray();

    private static string NormalizeHandle(string raw) =>
        raw.Trim().TrimStart('@').ToLowerInvariant();

    /// <summary>
    /// Pre-loads the existing (provider, handle) pairs in one round-trip so the
    /// enqueue loop can decide locally whether each cell is already seeded.
    /// </summary>
    private async Task<Dictionary<SocialProvider, HashSet<string>>> LoadExistingHandlesAsync(
        IReadOnlyCollection<CatalogRow> rows,
        CancellationToken ct)
    {
        var providersInCatalog = rows.SelectMany(r => r.Handles.Keys).Distinct().ToArray();

        var pairs = await _db.SocialAccounts
            .Where(sa => providersInCatalog.Contains(sa.Provider))
            .Select(sa => new { sa.Provider, sa.Handle })
            .ToListAsync(ct);

        return pairs
            .GroupBy(p => p.Provider)
            .ToDictionary(
                g => g.Key,
                g => new HashSet<string>(g.Select(x => x.Handle.ToLowerInvariant()), StringComparer.OrdinalIgnoreCase));
    }

    private string ResolvePath(string configured) =>
        Path.IsPathRooted(configured) ? configured : Path.Combine(_env.ContentRootPath, configured);

    private sealed record CatalogRow(IReadOnlyDictionary<SocialProvider, string> Handles);
}
