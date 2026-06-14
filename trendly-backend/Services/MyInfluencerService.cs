using Microsoft.EntityFrameworkCore;
using Trendly.Data;
using Trendly.Contracts.MyInfluencer;
using Trendly.Models;

namespace Trendly.Services;

public interface IMyInfluencerService
{
    Task<MyInfluencerOverviewDto?> GetOverviewAsync(Guid userId, Guid influencerProfileId, CancellationToken ct = default);
    Task<MyInfluencerContractDto?> GetContractAsync(Guid userId, Guid influencerProfileId, CancellationToken ct = default);
    Task<(bool Success, string? Error)> ProposeContractChangeAsync(Guid userId, Guid influencerProfileId, ProposeContractChangeRequest req, CancellationToken ct = default);
    Task<List<ContractHistoryItemDto>> GetHistoryAsync(Guid userId, Guid influencerProfileId, CancellationToken ct = default);
    Task<MyInfluencerCampaignsDto?> GetCampaignsAsync(Guid userId, Guid influencerProfileId, CancellationToken ct = default);
}

public class MyInfluencerService : IMyInfluencerService
{
    private readonly ApplicationDbContext _db;
    private readonly IWebHostEnvironment _env;

    public MyInfluencerService(ApplicationDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    private async Task<Guid?> GetAgencyIdAsync(Guid userId, CancellationToken ct)
    {
        var member = await _db.AgencyMembers
            .FirstOrDefaultAsync(m => m.UserId == userId, ct);
        if (member is not null) return member.AgencyId;

        if (!_env.IsDevelopment()) return null;

        var agency = new Agency
        {
            Id = Guid.NewGuid(),
            Name = "Mock Agency",
            Description = "Development mock agency for local influencer roster",
            Plan = AgencyPlan.Free,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
        };
        _db.Agencies.Add(agency);
        _db.AgencyMembers.Add(new AgencyMember
        {
            Id = Guid.NewGuid(),
            AgencyId = agency.Id,
            UserId = userId,
            Role = AgencyMemberRole.Owner,
            JoinedAt = DateTime.UtcNow,
        });
        await _db.SaveChangesAsync(ct);
        return agency.Id;
    }

    public async Task<MyInfluencerOverviewDto?> GetOverviewAsync(Guid userId, Guid influencerProfileId, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdAsync(userId, ct);
        if (agencyId is null) return null;

        var profile = await _db.InfluencerProfiles
            .Include(p => p.SocialAccounts)
                .ThenInclude(s => s.Stats)
            .Include(p => p.SocialAccounts)
                .ThenInclude(s => s.Demographics)
            .FirstOrDefaultAsync(p => p.Id == influencerProfileId, ct);

        if (profile is null) return null;

        // Get campaigns with this influencer via applications
        var apps = await _db.Applications
            .Include(a => a.Campaign).ThenInclude(c => c.BrandProfile)
            .Where(a => a.InfluencerProfileId == influencerProfileId
                        && a.Status == ApplicationStatus.Accepted)
            .ToListAsync(ct);

        var primaryAccount = profile.SocialAccounts.FirstOrDefault();
        var latestStats = primaryAccount?.Stats;
        // Demographics uses JsonDocument fields, skip gender parsing

        var collabs = apps.Take(5).Select(a => new CollabItem
        {
            BrandName = a.Campaign.BrandProfile?.BrandName ?? a.Campaign.Name ?? "Brand",
            Description = a.Campaign.Name ?? "Campaign",
            PostCount = 0,
            Date = a.Campaign.PostingDate.HasValue
                ? a.Campaign.PostingDate.Value.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc)
                : a.RespondedAt ?? a.CreatedAt,
        }).ToList();

        return new MyInfluencerOverviewDto
        {
            TotalCampaigns = apps.Count,
            TotalRevenue = 0,
            AgencyShare = 0,
            TotalCampaignsDelta = 0,
            Followers = (int)(latestStats?.FollowerCount ?? 0),
            EngagementRate = latestStats?.EngagementRate ?? 0,
            AverageLikes = latestStats?.AverageLikes ?? 0,
            AverageViews = latestStats?.AverageViews ?? 0,
            Gender = null,
            AgeGroups = [],
            Geography = [],
            RevenueHistory = [],
            ContentTypes = [],
            Collabs = collabs,
            AudienceQuality = null,
        };
    }

    public async Task<MyInfluencerContractDto?> GetContractAsync(Guid userId, Guid influencerProfileId, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdAsync(userId, ct);
        if (agencyId is null) return null;

        var contract = await _db.InfluencerContracts
            .Include(c => c.ChangeRequests.OrderByDescending(r => r.CreatedAt).Take(10))
                .ThenInclude(r => r.RequestedByUser)
            .FirstOrDefaultAsync(c => c.AgencyId == agencyId && c.InfluencerProfileId == influencerProfileId, ct);

        // Auto-create contract if it doesn't exist
        if (contract is null)
        {
            contract = new InfluencerContract
            {
                Id = Guid.NewGuid(),
                AgencyId = agencyId.Value,
                InfluencerProfileId = influencerProfileId,
                Model = CommissionModel.Percentage,
                CommissionRate = 20,
                Status = ContractStatus.Active,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
            };
            _db.InfluencerContracts.Add(contract);
            await _db.SaveChangesAsync(ct);
        }

        var pending = contract.ChangeRequests.FirstOrDefault(r => r.Status == ChangeRequestStatus.Pending);
        var history = contract.ChangeRequests.Where(r => r.Status != ChangeRequestStatus.Pending)
            .Take(5).ToList();

        return ToContractDto(contract, pending, history);
    }

    public async Task<(bool Success, string? Error)> ProposeContractChangeAsync(
        Guid userId, Guid influencerProfileId, ProposeContractChangeRequest req, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdAsync(userId, ct);
        if (agencyId is null) return (false, "agency.forbidden");

        var contract = await _db.InfluencerContracts
            .Include(c => c.ChangeRequests.Where(r => r.Status == ChangeRequestStatus.Pending))
            .FirstOrDefaultAsync(c => c.AgencyId == agencyId && c.InfluencerProfileId == influencerProfileId, ct);

        if (contract is null) return (false, "contract.not_found");
        if (contract.ChangeRequests.Any(r => r.Status == ChangeRequestStatus.Pending))
            return (false, "contract.pending_request_exists");

        if (!Enum.TryParse<CommissionModel>(req.Model, ignoreCase: true, out var model))
            model = CommissionModel.Percentage;

        var changeReq = new ContractChangeRequest
        {
            Id = Guid.NewGuid(),
            ContractId = contract.Id,
            RequestedByUserId = userId,
            NewModel = model,
            NewCommissionRate = req.CommissionRate,
            Comment = req.Comment,
            Status = ChangeRequestStatus.Pending,
            CreatedAt = DateTime.UtcNow,
        };

        contract.Status = ContractStatus.PendingChange;
        _db.ContractChangeRequests.Add(changeReq);
        await _db.SaveChangesAsync(ct);
        return (true, null);
    }

    public async Task<List<ContractHistoryItemDto>> GetHistoryAsync(Guid userId, Guid influencerProfileId, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdAsync(userId, ct);
        if (agencyId is null) return [];

        var contract = await _db.InfluencerContracts
            .Include(c => c.ChangeRequests.OrderByDescending(r => r.CreatedAt))
                .ThenInclude(r => r.RequestedByUser)
            .FirstOrDefaultAsync(c => c.AgencyId == agencyId && c.InfluencerProfileId == influencerProfileId, ct);

        if (contract is null) return [];

        var result = new List<ContractHistoryItemDto>();

        foreach (var req in contract.ChangeRequests)
        {
            var type = req.Status switch
            {
                ChangeRequestStatus.Approved => "ChangeApproved",
                ChangeRequestStatus.Rejected => "ChangeRejected",
                ChangeRequestStatus.Pending => "ChangePending",
                _ => "Change"
            };
            var statusLabel = req.Status switch
            {
                ChangeRequestStatus.Approved => "Applied",
                ChangeRequestStatus.Rejected => "Rejected",
                ChangeRequestStatus.Pending => "Pending",
                _ => "Unknown"
            };

            result.Add(new ContractHistoryItemDto
            {
                Id = req.Id,
                Type = type,
                Date = req.CreatedAt,
                Status = statusLabel,
                InitiatorName = req.RequestedByUser?.Email ?? "Агентство",
                Note = req.Comment,
                Before = req.Status == ChangeRequestStatus.Approved ? new Dictionary<string, string>
                {
                    ["Комиссия агентства"] = $"{contract.CommissionRate}%",
                    ["Минимальная ставка"] = $"{contract.MinimumRate:N0}",
                    ["Срок оплаты"] = $"{contract.PaymentTermDays} дней",
                } : null,
                After = req.Status == ChangeRequestStatus.Approved ? new Dictionary<string, string>
                {
                    ["Комиссия агентства"] = $"{req.NewCommissionRate}%",
                    ["Минимальная ставка"] = $"{contract.MinimumRate:N0}",
                    ["Срок оплаты"] = $"{contract.PaymentTermDays} дней",
                } : null,
                Proposed = req.Status == ChangeRequestStatus.Pending ? new Dictionary<string, string>
                {
                    ["Комиссия агентства"] = $"{req.NewCommissionRate}%",
                    ["Минимальная ставка"] = $"{contract.MinimumRate:N0}",
                    ["Срок оплаты"] = $"{contract.PaymentTermDays} дней",
                } : null,
            });
        }

        // Add initial signing if no history
        if (!result.Any())
        {
            result.Add(new ContractHistoryItemDto
            {
                Id = Guid.Empty,
                Type = "InitialSigning",
                Date = contract.CreatedAt,
                Status = "Signed",
                InitiatorName = "Агентство",
                Before = new Dictionary<string, string>
                {
                    ["Комиссия агентства"] = $"{contract.CommissionRate}%",
                    ["Минимальная ставка"] = $"{contract.MinimumRate:N0}",
                    ["Срок оплаты"] = $"{contract.PaymentTermDays} дней",
                    ["Срок договора"] = $"{contract.ContractTermMonths} месяца",
                },
            });
        }

        return result;
    }

    public async Task<MyInfluencerCampaignsDto?> GetCampaignsAsync(Guid userId, Guid influencerProfileId, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdAsync(userId, ct);
        if (agencyId is null) return null;

        var apps = await _db.Applications
            .Include(a => a.Campaign).ThenInclude(c => c.BrandProfile)
            .Where(a => a.InfluencerProfileId == influencerProfileId
                        && a.Status == ApplicationStatus.Accepted)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync(ct);

        var items = apps.Select(a =>
        {
            var daysLeft = a.Campaign.PostingDate.HasValue
                ? (int)(a.Campaign.PostingDate.Value.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc) - DateTime.UtcNow).TotalDays
                : 0;
            return new MyInfluencerCampaignDto
            {
                CampaignId = a.CampaignId,
                Name = a.Campaign.Name ?? "Кампания",
                BrandName = a.Campaign.BrandProfile?.BrandName,
                StartDate = a.Campaign.StartAt?.ToString("dd MMM") ?? "",
                EndDate = a.Campaign.PostingDate?.ToString("dd MMM") ?? "",
                Status = a.Campaign.Status.ToString(),
                PostCount = 0,
                Reach = 0,
                Engagement = 0,
                Payment = 0,
                DaysLeft = Math.Max(0, daysLeft),
            };
        }).ToList();

        return new MyInfluencerCampaignsDto
        {
            Total = items.Count,
            Active = items.Count(i => i.Status == "Active" || i.Status == "Published"),
            Completed = items.Count(i => i.Status == "Completed" || i.Status == "Cancelled"),
            TotalRevenue = 0,
            Items = items,
        };
    }

    private static MyInfluencerContractDto ToContractDto(
        InfluencerContract contract,
        ContractChangeRequest? pending,
        List<ContractChangeRequest> history)
    {
        return new MyInfluencerContractDto
        {
            Id = contract.Id,
            Model = contract.Model.ToString(),
            CommissionRate = contract.CommissionRate,
            InfluencerRate = 100 - contract.CommissionRate,
            MinimumRate = contract.MinimumRate,
            PaymentTermDays = contract.PaymentTermDays,
            ContractTermMonths = contract.ContractTermMonths,
            Status = contract.Status.ToString(),
            PendingRequest = pending is null ? null : ToChangeRequestDto(pending),
            RecentHistory = history.Select(ToChangeRequestDto).ToList(),
            CreatedAt = contract.CreatedAt,
        };
    }

    private static ContractChangeRequestDto ToChangeRequestDto(ContractChangeRequest req) => new()
    {
        Id = req.Id,
        NewModel = req.NewModel.ToString(),
        NewCommissionRate = req.NewCommissionRate,
        NewInfluencerRate = 100 - req.NewCommissionRate,
        Comment = req.Comment,
        Status = req.Status.ToString(),
        RequestedByName = req.RequestedByUser?.Email,
        RespondedByName = req.RespondedByName,
        CreatedAt = req.CreatedAt,
        RespondedAt = req.RespondedAt,
    };
}
