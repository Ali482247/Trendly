using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Agency;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public interface IAgencyCampaignsService
{
    Task<List<ActiveCampaignRowDto>> GetActiveCampaignsAsync(Guid userId, CancellationToken ct = default);
    Task<List<ActiveCampaignRowDto>> GetAllApplicationsAsync(Guid userId, CancellationToken ct = default);
    Task<List<ActiveCampaignRowDto>> GetPendingApplicationsAsync(Guid userId, CancellationToken ct = default);
    Task<AgencyContentStatsDto> GetContentAsync(Guid userId, CancellationToken ct = default);
}

public class AgencyCampaignsService : IAgencyCampaignsService
{
    private readonly ApplicationDbContext _db;
    private readonly IWebHostEnvironment _env;

    public AgencyCampaignsService(ApplicationDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    private async Task<List<Guid>> GetAgencyProfileIdsAsync(Guid userId, CancellationToken ct)
    {
        // Agency → AgencyBrand → BrandProfile → InfluencerFolder → InfluencerFolderItem
        var member = await _db.AgencyMembers.FirstOrDefaultAsync(m => m.UserId == userId, ct);
        if (member is null) return [];

        var agencyId = member.AgencyId;

        var brandProfileIds = await _db.Set<AgencyBrand>()
            .Where(ab => ab.AgencyId == agencyId)
            .Select(ab => ab.BrandProfileId)
            .ToListAsync(ct);

        if (!brandProfileIds.Any()) return [];

        var profileIds = await _db.InfluencerFolderItems
            .Include(i => i.Folder)
            .Where(i => i.Folder != null && brandProfileIds.Contains(i.Folder.BrandProfileId))
            .Select(i => i.InfluencerProfileId)
            .Distinct()
            .ToListAsync(ct);

        // Also include influencers with direct contracts
        var contractProfileIds = await _db.InfluencerContracts
            .Where(c => c.AgencyId == agencyId)
            .Select(c => c.InfluencerProfileId)
            .ToListAsync(ct);

        return profileIds.Union(contractProfileIds).Distinct().ToList();
    }

    public async Task<List<ActiveCampaignRowDto>> GetActiveCampaignsAsync(Guid userId, CancellationToken ct = default)
    {
        var profileIds = await GetAgencyProfileIdsAsync(userId, ct);
        if (!profileIds.Any()) return DevelopmentActiveCampaignsMock();

        var apps = await _db.Applications
            .Include(a => a.Campaign).ThenInclude(c => c.BrandProfile)
            .Include(a => a.InfluencerProfile).ThenInclude(p => p.SocialAccounts).ThenInclude(s => s.Stats)
            .Where(a => profileIds.Contains(a.InfluencerProfileId)
                     && a.Status != ApplicationStatus.Withdrawn
                     && a.Status != ApplicationStatus.Rejected)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync(ct);

        var rows = apps.Select(a => MapToRow(a)).ToList();
        if (_env.IsDevelopment()) rows = rows.Take(1).ToList();
        return rows.Count == 0 ? DevelopmentActiveCampaignsMock() : rows;
    }

    public async Task<List<ActiveCampaignRowDto>> GetAllApplicationsAsync(Guid userId, CancellationToken ct = default)
    {
        var profileIds = await GetAgencyProfileIdsAsync(userId, ct);
        if (!profileIds.Any()) return [];

        var apps = await _db.Applications
            .Include(a => a.Campaign).ThenInclude(c => c.BrandProfile)
            .Include(a => a.InfluencerProfile).ThenInclude(p => p.SocialAccounts).ThenInclude(s => s.Stats)
            .Where(a => profileIds.Contains(a.InfluencerProfileId))
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync(ct);

        return apps.Select(a => MapToRow(a)).ToList();
    }

    public async Task<List<ActiveCampaignRowDto>> GetPendingApplicationsAsync(Guid userId, CancellationToken ct = default)
    {
        var profileIds = await GetAgencyProfileIdsAsync(userId, ct);
        if (!profileIds.Any()) return [];

        var apps = await _db.Applications
            .Include(a => a.Campaign).ThenInclude(c => c.BrandProfile)
            .Include(a => a.InfluencerProfile).ThenInclude(p => p.SocialAccounts).ThenInclude(s => s.Stats)
            .Where(a => profileIds.Contains(a.InfluencerProfileId)
                     && a.Status == ApplicationStatus.Pending)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync(ct);

        return apps.Select(a => MapToRow(a)).ToList();
    }

    private static ActiveCampaignRowDto MapToRow(Application a)
    {
        var profile = a.InfluencerProfile;
        var primaryAccount = profile?.SocialAccounts?.FirstOrDefault();
        var stats = primaryAccount?.Stats;
        return new ActiveCampaignRowDto
        {
            ApplicationId = a.Id,
            CampaignId = a.CampaignId,
            CampaignName = a.Campaign.Name ?? "Кампания",
            BrandName = a.Campaign.BrandProfile?.BrandName,
            InfluencerProfileId = a.InfluencerProfileId,
            InfluencerName = profile?.FullName ?? "",
            InfluencerUsername = primaryAccount?.Handle,
            InfluencerAvatarUrl = null,
            ApplicationStatus = a.Status.ToString(),
            SubmissionDate = a.Campaign.StartAt?.ToString("dd MMM yyyy"),
            DeadlineDate = a.Campaign.PostingDate?.ToString("dd MMM yyyy"),
            Reach = (int)(stats?.FollowerCount ?? 0),
            Engagement = stats?.EngagementRate ?? 0,
            Niche = null,
        };
    }

    private List<ActiveCampaignRowDto> DevelopmentActiveCampaignsMock()
    {
        if (!_env.IsDevelopment()) return [];

        return
        [
            new ActiveCampaignRowDto
            {
                ApplicationId = Guid.Parse("7a6edc20-7b43-43a6-a202-1d420a000101"),
                CampaignId = Guid.Parse("7a6edc20-7b43-43a6-a202-1d420a000201"),
                CampaignName = "Summer Glow Campaign",
                BrandName = "BeautyLux",
                InfluencerProfileId = Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1001"),
                InfluencerName = "Mariya Style",
                InfluencerUsername = "mariya_style",
                InfluencerAvatarUrl = null,
                ApplicationStatus = "Accepted",
                SubmissionDate = DateTime.UtcNow.AddDays(-9).ToString("dd MMM yyyy"),
                DeadlineDate = DateTime.UtcNow.AddDays(21).ToString("dd MMM yyyy"),
                Reach = 125_400,
                Engagement = 6.99m,
                Niche = "Beauty",
            }
        ];
    }


    public async Task<AgencyContentStatsDto> GetContentAsync(Guid userId, CancellationToken ct = default)
    {
        var profileIds = await GetAgencyProfileIdsAsync(userId, ct);
        if (!profileIds.Any()) return new AgencyContentStatsDto();

        var iterations = await _db.Iterations
            .Include(i => i.Application).ThenInclude(a => a.InfluencerProfile).ThenInclude(p => p.SocialAccounts)
            .Include(i => i.Application).ThenInclude(a => a.Campaign)
            .Include(i => i.Contents).ThenInclude(c => c.File)
            .Where(i => profileIds.Contains(i.Application.InfluencerProfileId)
                     && i.Status != IterationStatus.Draft)
            .OrderByDescending(i => i.SubmittedAt ?? i.CreatedAt)
            .ToListAsync(ct);

        var items = iterations.Select(it =>
        {
            var profile = it.Application?.InfluencerProfile;
            var primaryAccount = profile?.SocialAccounts?.FirstOrDefault();
            var statusStr = it.Status switch
            {
                IterationStatus.Submitted => "Submitted",
                IterationStatus.Approved => "Approved",
                IterationStatus.RevisionRequested => "NeedsRevision",
                IterationStatus.Rejected => "Rejected",
                _ => "Submitted"
            };
            var firstContent = it.Contents.FirstOrDefault();
            return new AgencyContentItemDto
            {
                IterationId = it.Id,
                ApplicationId = it.ApplicationId,
                CampaignId = it.Application?.CampaignId ?? Guid.Empty,
                InfluencerUsername = primaryAccount?.Handle ?? "",
                InfluencerName = profile?.FullName ?? "",
                CampaignName = it.Application?.Campaign?.Name ?? "Кампания",
                PostingDate = it.Application?.Campaign?.PostingDate?.ToString("dd.MM.yyyy"),
                ContentType = "Instagram Post",
                PreviewUrl = null,
                Status = statusStr,
                Round = it.Round,
            };
        }).ToList();

        return new AgencyContentStatsDto
        {
            Total = items.Count,
            Pending = items.Count(i => i.Status == "Submitted"),
            Approved = items.Count(i => i.Status == "Approved"),
            NeedsRevision = items.Count(i => i.Status == "NeedsRevision"),
            Items = items,
        };
    }
}
