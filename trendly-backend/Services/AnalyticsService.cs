using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Analytics;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record AnalyticsOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IAnalyticsService
{
    Task<IReadOnlyList<AnalyticsProjectDto>> ListProjectsAsync(Guid userId, CancellationToken ct = default);
    Task<IReadOnlyList<AnalyticsTemplateDto>> ListTemplatesAsync(Guid userId, CancellationToken ct = default);
    Task<AnalyticsOutcome<AnalyticsTemplateDto>> SaveTemplateAsync(Guid userId, UpsertAnalyticsTemplateRequest req, CancellationToken ct = default);
}

public class AnalyticsService : IAnalyticsService
{
    private static readonly HashSet<string> Metrics = new(StringComparer.OrdinalIgnoreCase)
        { "CTR", "ER", "ROI", "CPA", "GMV", "CPO", "CPM", "CPC", "Clicks", "Views", "Reach" };

    private static readonly HashSet<string> ValueFormats = new(StringComparer.OrdinalIgnoreCase)
        { "Number", "Percent" };

    private static readonly HashSet<string> Visualizations = new(StringComparer.OrdinalIgnoreCase)
        { "Bar", "Line", "Pie", "Difference" };

    private static readonly HashSet<string> Sizes = new(StringComparer.OrdinalIgnoreCase)
        { "1x4", "1x8", "4x4", "4x8" };

    private readonly ApplicationDbContext _db;

    public AnalyticsService(ApplicationDbContext db) { _db = db; }

    public async Task<IReadOnlyList<AnalyticsProjectDto>> ListProjectsAsync(Guid userId, CancellationToken ct = default)
    {
        var brandIds = await AccessibleBrandIds(userId, ct);

        return await _db.Campaigns
            .Where(c => brandIds.Contains(c.BrandProfileId))
            .OrderByDescending(c => c.UpdatedAt)
            .Select(c => new AnalyticsProjectDto
            {
                Id = c.Id,
                Name = c.Name ?? string.Empty,
            })
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<AnalyticsTemplateDto>> ListTemplatesAsync(Guid userId, CancellationToken ct = default)
    {
        return await _db.AnalyticsTemplates
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.UpdatedAt)
            .Select(t => ToDto(t))
            .ToListAsync(ct);
    }

    public async Task<AnalyticsOutcome<AnalyticsTemplateDto>> SaveTemplateAsync(
        Guid userId,
        UpsertAnalyticsTemplateRequest req,
        CancellationToken ct = default)
    {
        var error = Validate(req);
        if (error is not null) return new(false, error, null);

        if (req.CampaignId is not null && !await CanAccessCampaign(userId, req.CampaignId.Value, ct))
            return new(false, "analytics.project_forbidden", null);

        var template = new AnalyticsTemplate
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            CampaignId = req.CampaignId,
            Name = req.Name.Trim(),
            Period = req.Period.Trim(),
            Metric = Normalize(req.Metric, Metrics),
            ValueFormat = Normalize(req.ValueFormat, ValueFormats),
            Visualization = Normalize(req.Visualization, Visualizations),
            Size = Normalize(req.Size, Sizes),
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
        };

        _db.AnalyticsTemplates.Add(template);
        await _db.SaveChangesAsync(ct);
        return new(true, null, ToDto(template));
    }

    private static string? Validate(UpsertAnalyticsTemplateRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Name)) return "analytics.name_required";
        if (string.IsNullOrWhiteSpace(req.Period)) return "analytics.period_required";
        if (!Metrics.Contains(req.Metric)) return "analytics.metric_invalid";
        if (!ValueFormats.Contains(req.ValueFormat)) return "analytics.value_format_invalid";
        if (!Visualizations.Contains(req.Visualization)) return "analytics.visualization_invalid";
        if (!Sizes.Contains(req.Size)) return "analytics.size_invalid";
        return null;
    }

    private async Task<bool> CanAccessCampaign(Guid userId, Guid campaignId, CancellationToken ct)
    {
        var brandIds = await AccessibleBrandIds(userId, ct);
        return await _db.Campaigns.AnyAsync(c => c.Id == campaignId && brandIds.Contains(c.BrandProfileId), ct);
    }

    private async Task<List<Guid>> AccessibleBrandIds(Guid userId, CancellationToken ct)
    {
        var ownBrands = await _db.BrandProfileMembers
            .Where(m => m.UserId == userId && m.LeftAt == null)
            .Select(m => m.BrandProfileId)
            .ToListAsync(ct);

        var agencyBrands = await _db.AgencyBrands
            .Where(ab => ab.Agency.Members.Any(m => m.UserId == userId))
            .Select(ab => ab.BrandProfileId)
            .ToListAsync(ct);

        return ownBrands.Concat(agencyBrands).Distinct().ToList();
    }

    private static string Normalize(string value, HashSet<string> allowed) =>
        allowed.First(x => string.Equals(x, value, StringComparison.OrdinalIgnoreCase));

    private static AnalyticsTemplateDto ToDto(AnalyticsTemplate t) => new()
    {
        Id = t.Id,
        CampaignId = t.CampaignId,
        Name = t.Name,
        Period = t.Period,
        Metric = t.Metric,
        ValueFormat = t.ValueFormat,
        Visualization = t.Visualization,
        Size = t.Size,
        CreatedAt = t.CreatedAt,
        UpdatedAt = t.UpdatedAt,
    };
}
