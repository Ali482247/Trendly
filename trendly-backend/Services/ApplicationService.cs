using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Collaboration;
using Trendly.Contracts.Common;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record AppOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IApplicationService
{
    Task<AppOutcome<ApplicationDto>> ApplyAsync(Guid userId, ApplyToCampaignRequest req, CancellationToken ct = default);
    Task<AppOutcome<ApplicationDto>> ApplyBehalfAsync(ApplyBehalfRequest req, CancellationToken ct = default);
    Task<AppOutcome<ApplicationDto>> InviteAsync(Guid userId, InviteInfluencerRequest req, CancellationToken ct = default);
    Task<AppOutcome<ApplicationDto>> AcceptAsync(Guid userId, Guid applicationId, CancellationToken ct = default);
    Task<AppOutcome<ApplicationDto>> RejectAsync(Guid userId, Guid applicationId, CancellationToken ct = default);
    Task<AppOutcome<ApplicationDto>> WithdrawAsync(Guid userId, Guid applicationId, CancellationToken ct = default);
    Task<AppOutcome<ApplicationDto>> CompleteAsync(Guid userId, Guid applicationId, CancellationToken ct = default);
    Task<AppOutcome<ApplicationDto>> GetAsync(Guid userId, Guid applicationId, CancellationToken ct = default);
    Task<PageResponse<ApplicationDto>> ListForInfluencerAsync(Guid userId, int page, int pageSize, CancellationToken ct = default);
    Task<PageResponse<ApplicationDto>> ListForCampaignAsync(Guid userId, Guid campaignId, int page, int pageSize, CancellationToken ct = default);
}

public class ApplicationService : IApplicationService
{
    private readonly ApplicationDbContext _db;
    private readonly IFileStorageService _files;
    private readonly IHttpContextAccessor _http;

    public ApplicationService(ApplicationDbContext db, IFileStorageService files, IHttpContextAccessor http)
    {
        _db = db; _files = files; _http = http;
    }

    public async Task<AppOutcome<ApplicationDto>> ApplyAsync(Guid userId, ApplyToCampaignRequest req, CancellationToken ct = default)
    {
        var influencer = await _db.InfluencerProfiles.FirstOrDefaultAsync(p => p.UserId == userId, ct);
        if (influencer is null) return new(false, "application.not_influencer", null);

        var campaign = await _db.Campaigns.FirstOrDefaultAsync(c => c.Id == req.CampaignId, ct);
        if (campaign is null) return new(false, "campaign.not_found", null);
        if (campaign.Status != CampaignStatus.Active) return new(false, "campaign.not_active", null);
        if (campaign.Visibility == CampaignVisibility.Private) return new(false, "campaign.invite_only", null);

        var existing = await _db.Applications.AnyAsync(a => a.CampaignId == campaign.Id && a.InfluencerProfileId == influencer.Id, ct);
        if (existing) return new(false, "application.already_exists", null);

        var row = new Models.Application
        {
            Id = Guid.NewGuid(),
            CampaignId = campaign.Id,
            InfluencerProfileId = influencer.Id,
            Direction = ApplicationDirection.InfluencerApplied,
            Status = ApplicationStatus.Pending,
            MaxIterations = campaign.DefaultMaxIterations,
            Message = req.Message,
        };
        _db.Applications.Add(row);
        await SeedApplicationChatAsync(row.Id, campaign.BrandProfileId, influencer, ct);

        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(row.Id, ct));
    }

    public async Task<AppOutcome<ApplicationDto>> ApplyBehalfAsync(ApplyBehalfRequest req, CancellationToken ct = default)
    {
        var campaign = await _db.Campaigns.FirstOrDefaultAsync(c => c.Id == req.CampaignId, ct);
        if (campaign is null) return new(false, "campaign.not_found", null);
        if (campaign.Status != CampaignStatus.Active) return new(false, "campaign.not_active", null);
        if (campaign.Visibility == CampaignVisibility.Private) return new(false, "campaign.invite_only", null);

        var influencer = await _db.InfluencerProfiles.FirstOrDefaultAsync(p => p.Id == req.InfluencerProfileId, ct);
        if (influencer is null) return new(false, "influencer.not_found", null);

        var existing = await _db.Applications.AnyAsync(a => a.CampaignId == campaign.Id && a.InfluencerProfileId == influencer.Id, ct);
        if (existing) return new(false, "application.already_exists", null);

        var row = new Models.Application
        {
            Id = Guid.NewGuid(),
            CampaignId = campaign.Id,
            InfluencerProfileId = influencer.Id,
            Direction = ApplicationDirection.InfluencerApplied,
            Status = ApplicationStatus.Pending,
            MaxIterations = campaign.DefaultMaxIterations,
            Message = req.Message,
        };
        _db.Applications.Add(row);
        await SeedApplicationChatAsync(row.Id, campaign.BrandProfileId, influencer, ct);

        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(row.Id, ct));
    }

    public async Task<AppOutcome<ApplicationDto>> InviteAsync(Guid userId, InviteInfluencerRequest req, CancellationToken ct = default)
    {
        var campaign = await _db.Campaigns.FirstOrDefaultAsync(c => c.Id == req.CampaignId, ct);
        if (campaign is null) return new(false, "campaign.not_found", null);
        if (!await IsBrandMember(userId, campaign.BrandProfileId, ct)) return new(false, "application.forbidden", null);

        var influencer = await _db.InfluencerProfiles.FirstOrDefaultAsync(p => p.Id == req.InfluencerProfileId, ct);
        if (influencer is null) return new(false, "influencer.not_found", null);

        var existing = await _db.Applications.FirstOrDefaultAsync(a => a.CampaignId == campaign.Id && a.InfluencerProfileId == influencer.Id, ct);
        if (existing is not null) return new(false, "application.already_exists", null);

        var row = new Models.Application
        {
            Id = Guid.NewGuid(),
            CampaignId = campaign.Id,
            InfluencerProfileId = influencer.Id,
            Direction = ApplicationDirection.BrandInvited,
            Status = ApplicationStatus.Pending,
            MaxIterations = campaign.DefaultMaxIterations,
            Message = req.Message,
        };
        _db.Applications.Add(row);
        await SeedApplicationChatAsync(row.Id, campaign.BrandProfileId, influencer, ct);

        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(row.Id, ct));
    }

    // Bootstraps (or backfills) the per-application chat: one Chat row plus a
    // ChatMember for every active brand member and (when claimed) the
    // influencer's user. Idempotent: safe to call again on existing
    // applications - it will only insert chats/members that are missing.
    // Without this seed the chat exists but is unreachable - ChatService gates
    // every read/write on ChatMember.
    private async Task SeedApplicationChatAsync(Guid applicationId, Guid brandProfileId, InfluencerProfile influencer, CancellationToken ct)
    {
        var existingChat = await _db.Chats.FirstOrDefaultAsync(c => c.ApplicationId == applicationId, ct);
        Guid chatId;
        if (existingChat is null)
        {
            chatId = Guid.NewGuid();
            _db.Chats.Add(new Chat { Id = chatId, Type = ChatType.Application, ApplicationId = applicationId });
        }
        else
        {
            chatId = existingChat.Id;
        }

        var existingMemberIds = existingChat is null
            ? new HashSet<Guid>()
            : (await _db.ChatMembers
                .Where(m => m.ChatId == chatId)
                .Select(m => m.UserId)
                .ToListAsync(ct)).ToHashSet();

        var brandMemberUserIds = await _db.BrandProfileMembers
            .Where(m => m.BrandProfileId == brandProfileId && m.LeftAt == null)
            .Select(m => m.UserId)
            .ToListAsync(ct);

        foreach (var uid in brandMemberUserIds.Distinct())
        {
            if (!existingMemberIds.Add(uid)) continue;
            _db.ChatMembers.Add(new ChatMember
            {
                Id = Guid.NewGuid(),
                ChatId = chatId,
                UserId = uid,
                Role = ChatMemberRole.Participant,
            });
        }

        if (influencer.UserId is Guid influencerUserId && existingMemberIds.Add(influencerUserId))
        {
            _db.ChatMembers.Add(new ChatMember
            {
                Id = Guid.NewGuid(),
                ChatId = chatId,
                UserId = influencerUserId,
                Role = ChatMemberRole.Participant,
            });
        }
    }

    public async Task<AppOutcome<ApplicationDto>> AcceptAsync(Guid userId, Guid id, CancellationToken ct = default)
    {
        var (a, side) = await LoadWithSide(userId, id, ct);
        if (a is null) return new(false, "application.not_found", null);

        // InfluencerApplied: brand approves. BrandInvited: influencer accepts.
        if (a.Direction == ApplicationDirection.InfluencerApplied && side != Side.Brand)
            return new(false, "application.forbidden", null);
        if (a.Direction == ApplicationDirection.BrandInvited && side != Side.Influencer)
            return new(false, "application.forbidden", null);
        if (a.Status != ApplicationStatus.Pending) return new(false, "application.bad_transition", null);

        a.Status = ApplicationStatus.Accepted;
        a.RespondedAt = DateTime.UtcNow;
        a.UpdatedAt = DateTime.UtcNow;

        // Backfill the application chat if it pre-dates the chat-seed change or
        // somehow lost members. Idempotent.
        await SeedApplicationChatAsync(a.Id, a.Campaign.BrandProfileId, a.InfluencerProfile, ct);

        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(id, ct));
    }

    public Task<AppOutcome<ApplicationDto>> RejectAsync(Guid userId, Guid id, CancellationToken ct = default) =>
        TransitionAsync(userId, id, (a, side) =>
        {
            if (a.Direction == ApplicationDirection.InfluencerApplied && side != Side.Brand)
                return "application.forbidden";
            if (a.Direction == ApplicationDirection.BrandInvited && side != Side.Influencer)
                return "application.forbidden";
            if (a.Status != ApplicationStatus.Pending) return "application.bad_transition";
            a.Status = ApplicationStatus.Rejected;
            a.RespondedAt = DateTime.UtcNow;
            return null;
        }, ct);

    public Task<AppOutcome<ApplicationDto>> WithdrawAsync(Guid userId, Guid id, CancellationToken ct = default) =>
        TransitionAsync(userId, id, (a, side) =>
        {
            // Either party can withdraw their own *pending* application.
            if (a.Direction == ApplicationDirection.InfluencerApplied && side != Side.Influencer)
                return "application.forbidden";
            if (a.Direction == ApplicationDirection.BrandInvited && side != Side.Brand)
                return "application.forbidden";
            if (a.Status != ApplicationStatus.Pending) return "application.bad_transition";
            a.Status = ApplicationStatus.Withdrawn;
            a.RespondedAt = DateTime.UtcNow;
            return null;
        }, ct);

    public Task<AppOutcome<ApplicationDto>> CompleteAsync(Guid userId, Guid id, CancellationToken ct = default) =>
        TransitionAsync(userId, id, (a, side) =>
        {
            if (side != Side.Brand) return "application.forbidden";
            if (a.Status != ApplicationStatus.Accepted) return "application.bad_transition";
            a.Status = ApplicationStatus.Completed;
            a.CompletedAt = DateTime.UtcNow;
            return null;
        }, ct);

    public async Task<AppOutcome<ApplicationDto>> GetAsync(Guid userId, Guid id, CancellationToken ct = default)
    {
        var (a, side) = await LoadWithSide(userId, id, ct);
        if (a is null) return new(false, "application.not_found", null);
        if (side == Side.Outsider) return new(false, "application.forbidden", null);
        return new(true, null, await LoadDto(id, ct));
    }

    public async Task<PageResponse<ApplicationDto>> ListForInfluencerAsync(Guid userId, int page, int pageSize, CancellationToken ct = default)
    {
        var influencer = await _db.InfluencerProfiles.FirstOrDefaultAsync(p => p.UserId == userId, ct);
        if (influencer is null) return Empty(page, pageSize);
        var q = _db.Applications.Where(a => a.InfluencerProfileId == influencer.Id);
        var total = await q.LongCountAsync(ct);
        var items = await LoadDtos(q.OrderByDescending(a => a.UpdatedAt).Skip((page - 1) * pageSize).Take(pageSize), ct);
        return new PageResponse<ApplicationDto> { Page = page, PageSize = pageSize, Total = total, Items = items };
    }

    public async Task<PageResponse<ApplicationDto>> ListForCampaignAsync(Guid userId, Guid campaignId, int page, int pageSize, CancellationToken ct = default)
    {
        var campaign = await _db.Campaigns.FirstOrDefaultAsync(c => c.Id == campaignId, ct);
        if (campaign is null) return Empty(page, pageSize);
        if (!await IsBrandMember(userId, campaign.BrandProfileId, ct)) return Empty(page, pageSize);

        var q = _db.Applications.Where(a => a.CampaignId == campaignId);
        var total = await q.LongCountAsync(ct);
        var items = await LoadDtos(q.OrderByDescending(a => a.UpdatedAt).Skip((page - 1) * pageSize).Take(pageSize), ct);
        return new PageResponse<ApplicationDto> { Page = page, PageSize = pageSize, Total = total, Items = items };
    }

    // -------------------- helpers --------------------

    private enum Side { Brand, Influencer, Outsider }

    private async Task<(Models.Application?, Side)> LoadWithSide(Guid userId, Guid id, CancellationToken ct)
    {
        var a = await _db.Applications
            .Include(x => x.Campaign)
            .Include(x => x.InfluencerProfile)
            .FirstOrDefaultAsync(x => x.Id == id, ct);
        if (a is null) return (null, Side.Outsider);

        if (a.InfluencerProfile?.UserId == userId) return (a, Side.Influencer);
        if (await IsBrandMember(userId, a.Campaign.BrandProfileId, ct)) return (a, Side.Brand);
        return (a, Side.Outsider);
    }

    private async Task<AppOutcome<ApplicationDto>> TransitionAsync(Guid userId, Guid id, Func<Models.Application, Side, string?> apply, CancellationToken ct)
    {
        var (a, side) = await LoadWithSide(userId, id, ct);
        if (a is null) return new(false, "application.not_found", null);
        var err = apply(a, side);
        if (err is not null) return new(false, err, null);
        a.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(id, ct));
    }

    private Task<bool> IsBrandMember(Guid userId, Guid brandId, CancellationToken ct) =>
        _db.BrandProfileMembers.AnyAsync(m => m.BrandProfileId == brandId && m.UserId == userId && m.LeftAt == null, ct);

    private async Task<ApplicationDto> LoadDto(Guid id, CancellationToken ct)
    {
        var a = await _db.Applications
            .Include(x => x.Campaign)
            .Include(x => x.InfluencerProfile)
                .ThenInclude(p => p!.ProfilePictureFile)
            .Include(x => x.InfluencerProfile)
                .ThenInclude(p => p!.SocialAccounts)
                .ThenInclude(s => s.Stats)
            .FirstAsync(x => x.Id == id, ct);
        return Map(a);
    }

    private async Task<IReadOnlyList<ApplicationDto>> LoadDtos(IQueryable<Models.Application> q, CancellationToken ct)
    {
        var rows = await q
            .Include(a => a.Campaign)
            .Include(a => a.InfluencerProfile)
                .ThenInclude(p => p!.ProfilePictureFile)
            .Include(a => a.InfluencerProfile)
                .ThenInclude(p => p!.SocialAccounts)
                .ThenInclude(s => s.Stats)
            .ToListAsync(ct);
        return rows.Select(Map).ToList();
    }

    private ApplicationDto Map(Models.Application a)
    {
        var primary = a.InfluencerProfile?.SocialAccounts
            .OrderByDescending(s => s.IsPrimary)
            .ThenBy(s => s.CreatedAt)
            .FirstOrDefault();
        var avatar = a.InfluencerProfile?.ProfilePictureFile;
        return new ApplicationDto
        {
            Id = a.Id,
            CampaignId = a.CampaignId,
            CampaignName = a.Campaign?.Name,
            InfluencerProfileId = a.InfluencerProfileId,
            InfluencerFullName = a.InfluencerProfile?.FullName,
            InfluencerHandle = primary?.Handle,
            InfluencerPlatform = primary?.Provider,
            InfluencerAvatarUrl = avatar is null ? null : BuildFileUrl(avatar),
            InfluencerFollowerCount = primary?.Stats?.FollowerCount,
            InfluencerEngagementRate = primary?.Stats?.EngagementRate,
            InfluencerSource = a.InfluencerProfile?.Source ?? InfluencerSource.Discovered,
            Direction = a.Direction,
            Status = a.Status,
            MaxIterations = a.MaxIterations,
            Message = a.Message,
            RespondedAt = a.RespondedAt,
            CompletedAt = a.CompletedAt,
            CreatedAt = a.CreatedAt,
            UpdatedAt = a.UpdatedAt,
        };
    }

    private string BuildFileUrl(Models.File f)
    {
        var request = _http.HttpContext?.Request;
        return request is null ? $"/api/v1/files/{f.Id}" : _files.BuildPublicUrl(request, f);
    }

    private static PageResponse<ApplicationDto> Empty(int page, int pageSize) => new() { Page = page, PageSize = pageSize, Total = 0 };
}
