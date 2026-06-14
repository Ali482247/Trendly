using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Http;
using Trendly.Authorization;
using Trendly.Contracts.Agency;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record AgencyOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IAgencyService
{
    Task<AgencyDto?> GetForUserAsync(Guid userId, CancellationToken ct = default);
    Task<AgencyOutcome<AgencyDto>> CreateAsync(Guid userId, CreateAgencyRequest req, CancellationToken ct = default);
    Task<AgencyOutcome<AgencyDto>> UpdateAsync(Guid userId, UpdateAgencyRequest req, CancellationToken ct = default);

    Task<AgencyOutcome<IReadOnlyList<AgencyMemberDto>>> ListMembersAsync(Guid userId, CancellationToken ct = default);
    Task<AgencyOutcome<AgencyInvitationDto>> InviteMemberAsync(Guid userId, InviteMemberRequest req, CancellationToken ct = default);
    Task<AgencyOutcome<object>> RemoveMemberAsync(Guid userId, Guid memberUserId, CancellationToken ct = default);
    Task<AgencyOutcome<object>> UpdateMemberRoleAsync(Guid userId, Guid memberUserId, AgencyMemberRole role, CancellationToken ct = default);
    Task<AgencyOutcome<object>> UpdateMemberPermissionsAsync(Guid userId, Guid memberId, UpdateMemberPermissionsRequest req, CancellationToken ct = default);
    Task<AgencyOutcome<IReadOnlyList<AgencyInvitationDto>>> ListInvitationsAsync(Guid userId, CancellationToken ct = default);
    Task<AgencyOutcome<object>> RevokeInvitationAsync(Guid userId, Guid invitationId, CancellationToken ct = default);
    Task<AgencyStatsDto> GetStatsAsync(Guid userId, CancellationToken ct = default);
}

public class AgencyService : IAgencyService
{
    private readonly ApplicationDbContext _db;
    private readonly IFileStorageService _files;
    private readonly IHttpContextAccessor _http;

    public AgencyService(ApplicationDbContext db, IFileStorageService files, IHttpContextAccessor http)
    {
        _db = db; _files = files; _http = http;
    }

    public async Task<AgencyDto?> GetForUserAsync(Guid userId, CancellationToken ct = default)
    {
        var agency = await QueryAgencyForUser(userId).FirstOrDefaultAsync(ct);
        return agency is null ? null : ToDto(agency);
    }

    public async Task<AgencyOutcome<AgencyDto>> CreateAsync(Guid userId, CreateAgencyRequest req, CancellationToken ct = default)
    {
        var existing = await QueryAgencyForUser(userId).FirstOrDefaultAsync(ct);
        if (existing is not null)
            return new(false, "agency.already_exists", null);

        var agency = new Agency
        {
            Id = Guid.NewGuid(),
            Name = req.Name.Trim(),
            Website = req.Website?.Trim(),
            Description = req.Description?.Trim(),
            LogoFileId = req.LogoFileId,
            LegalName = req.LegalName?.Trim(),
            Inn = req.Inn?.Trim(),
            Kpp = req.Kpp?.Trim(),
            Ogrn = req.Ogrn?.Trim(),
            LegalAddress = req.LegalAddress?.Trim(),
            DirectorName = req.DirectorName?.Trim(),
            Phone = req.Phone?.Trim(),
            BankAccount = req.BankAccount?.Trim(),
            CorrespondentAccount = req.CorrespondentAccount?.Trim(),
            BankName = req.BankName?.Trim(),
            Bik = req.Bik?.Trim(),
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
        return new(true, null, ToDto(agency));
    }

    public async Task<AgencyOutcome<AgencyDto>> UpdateAsync(Guid userId, UpdateAgencyRequest req, CancellationToken ct = default)
    {
        var agency = await _db.Agencies
            .Include(a => a.Members)
            .Include(a => a.Brands)
            .Include(a => a.LogoFile)
            .FirstOrDefaultAsync(a => a.Members.Any(m => m.UserId == userId && m.Role == AgencyMemberRole.Owner), ct);
        if (agency is null) return new(false, "agency.not_found_or_forbidden", null);

        if (req.Name is not null) agency.Name = req.Name.Trim();
        if (req.Website is not null) agency.Website = req.Website.Trim();
        if (req.Description is not null) agency.Description = req.Description.Trim();
        if (req.LogoFileId.HasValue) agency.LogoFileId = req.LogoFileId.Value;
        if (req.LegalName is not null) agency.LegalName = req.LegalName.Trim();
        if (req.Inn is not null) agency.Inn = req.Inn.Trim();
        if (req.Kpp is not null) agency.Kpp = req.Kpp.Trim();
        if (req.Ogrn is not null) agency.Ogrn = req.Ogrn.Trim();
        if (req.LegalAddress is not null) agency.LegalAddress = req.LegalAddress.Trim();
        if (req.DirectorName is not null) agency.DirectorName = req.DirectorName.Trim();
        if (req.Phone is not null) agency.Phone = req.Phone.Trim();
        if (req.BankAccount is not null) agency.BankAccount = req.BankAccount.Trim();
        if (req.CorrespondentAccount is not null) agency.CorrespondentAccount = req.CorrespondentAccount.Trim();
        if (req.BankName is not null) agency.BankName = req.BankName.Trim();
        if (req.Bik is not null) agency.Bik = req.Bik.Trim();
        agency.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);

        // Reload LogoFile if changed
        if (req.LogoFileId.HasValue)
            await _db.Entry(agency).Reference(a => a.LogoFile).LoadAsync(ct);

        return new(true, null, ToDto(agency));
    }

    public async Task<AgencyOutcome<IReadOnlyList<AgencyMemberDto>>> ListMembersAsync(Guid userId, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdForMemberAsync(userId, ct);
        if (agencyId is null) return new(false, "agency.not_found_or_forbidden", null);

        var members = await _db.AgencyMembers
            .Where(m => m.AgencyId == agencyId)
            .Include(m => m.User)
            .Include(m => m.InvitedByUser)
            .OrderBy(m => m.JoinedAt)
            .ToListAsync(ct);

        var invitations = await _db.AgencyInvitations
            .Where(i => i.AgencyId == agencyId && i.Status == InvitationStatus.Pending)
            .Include(i => i.InvitedByUser)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync(ct);

        var result = new List<AgencyMemberDto>();
        result.AddRange(members.Select(ToMemberDto));
        result.AddRange(invitations.Select(ToInvitationMemberDto));

        return new(true, null, result);
    }

    public async Task<AgencyOutcome<object>> UpdateMemberPermissionsAsync(Guid userId, Guid memberId, UpdateMemberPermissionsRequest req, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdForAdminAsync(userId, ct);
        if (agencyId is null) return new(false, "agency.forbidden", null);

        var member = await _db.AgencyMembers
            .FirstOrDefaultAsync(m => m.Id == memberId && m.AgencyId == agencyId, ct);
        if (member is null) return new(false, "agency.member_not_found", null);

        member.CanManageFinances = req.CanManageFinances;
        member.CanManageInfluencers = req.CanManageInfluencers;
        member.CanManageCampaigns = req.CanManageCampaigns;
        member.CanViewAnalytics = req.CanViewAnalytics;
        await _db.SaveChangesAsync(ct);
        return new(true, null, (object?)null);
    }

    public async Task<AgencyOutcome<AgencyInvitationDto>> InviteMemberAsync(Guid userId, InviteMemberRequest req, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdForAdminAsync(userId, ct);
        if (agencyId is null) return new(false, "agency.forbidden", null);

        if (!Enum.TryParse<AgencyMemberRole>(req.Role, ignoreCase: true, out var role))
            role = AgencyMemberRole.Viewer;

        // Revoke existing pending invitation for same email
        var existing = await _db.AgencyInvitations
            .FirstOrDefaultAsync(i => i.AgencyId == agencyId && i.Email == req.Email && i.Status == InvitationStatus.Pending, ct);
        if (existing is not null)
        {
            existing.Status = InvitationStatus.Revoked;
        }

        var invitation = new AgencyInvitation
        {
            Id = Guid.NewGuid(),
            AgencyId = agencyId.Value,
            Email = req.Email.Trim().ToLowerInvariant(),
            Role = role,
            Status = InvitationStatus.Pending,
            InvitedByUserId = userId,
            ExpiresAt = DateTime.UtcNow.AddDays(7),
            CreatedAt = DateTime.UtcNow,
        };

        _db.AgencyInvitations.Add(invitation);
        await _db.SaveChangesAsync(ct);
        return new(true, null, ToInvitationDto(invitation));
    }

    public async Task<AgencyOutcome<object>> RemoveMemberAsync(Guid userId, Guid memberUserId, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdForAdminAsync(userId, ct);
        if (agencyId is null) return new(false, "agency.forbidden", null);

        var member = await _db.AgencyMembers
            .FirstOrDefaultAsync(m => m.AgencyId == agencyId && m.UserId == memberUserId, ct);
        if (member is null) return new(false, "agency.member_not_found", null);
        if (member.Role == AgencyMemberRole.Owner) return new(false, "agency.cannot_remove_owner", null);

        _db.AgencyMembers.Remove(member);
        await _db.SaveChangesAsync(ct);
        return new(true, null, (object?)null);
    }

    public async Task<AgencyOutcome<object>> UpdateMemberRoleAsync(Guid userId, Guid memberUserId, AgencyMemberRole role, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdForAdminAsync(userId, ct);
        if (agencyId is null) return new(false, "agency.forbidden", null);
        if (role == AgencyMemberRole.Owner) return new(false, "agency.cannot_assign_owner", null);

        var member = await _db.AgencyMembers
            .FirstOrDefaultAsync(m => m.AgencyId == agencyId && m.UserId == memberUserId, ct);
        if (member is null) return new(false, "agency.member_not_found", null);
        if (member.Role == AgencyMemberRole.Owner) return new(false, "agency.cannot_change_owner_role", null);

        member.Role = role;
        await _db.SaveChangesAsync(ct);
        return new(true, null, (object?)null);
    }

    public async Task<AgencyOutcome<IReadOnlyList<AgencyInvitationDto>>> ListInvitationsAsync(Guid userId, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdForAdminAsync(userId, ct);
        if (agencyId is null) return new(false, "agency.forbidden", null);

        var invitations = await _db.AgencyInvitations
            .Where(i => i.AgencyId == agencyId && i.Status == InvitationStatus.Pending)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync(ct);

        return new(true, null, invitations.Select(ToInvitationDto).ToList());
    }

    public async Task<AgencyOutcome<object>> RevokeInvitationAsync(Guid userId, Guid invitationId, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdForAdminAsync(userId, ct);
        if (agencyId is null) return new(false, "agency.forbidden", null);

        var inv = await _db.AgencyInvitations
            .FirstOrDefaultAsync(i => i.Id == invitationId && i.AgencyId == agencyId, ct);
        if (inv is null) return new(false, "agency.invitation_not_found", null);

        inv.Status = InvitationStatus.Revoked;
        await _db.SaveChangesAsync(ct);
        return new(true, null, (object?)null);
    }

    public async Task<AgencyStatsDto> GetStatsAsync(Guid userId, CancellationToken ct = default)
    {
        var agencyId = await GetAgencyIdForMemberAsync(userId, ct);
        if (agencyId is null) return new AgencyStatsDto();

        var brandIds = await _db.AgencyBrands
            .Where(ab => ab.AgencyId == agencyId)
            .Select(ab => ab.BrandProfileId)
            .ToListAsync(ct);

        var totalCampaigns = brandIds.Count == 0 ? 0 :
            await _db.Campaigns.CountAsync(c => brandIds.Contains(c.BrandProfileId), ct);

        var activeInfluencers = brandIds.Count == 0 ? 0 :
            await _db.Applications
                .Where(a => a.Status == ApplicationStatus.Accepted &&
                            brandIds.Contains(a.Campaign.BrandProfileId))
                .Select(a => a.InfluencerProfileId)
                .Distinct()
                .CountAsync(ct);

        var contentPublished = brandIds.Count == 0 ? 0 :
            await _db.Iterations
                .Where(i => i.Status == IterationStatus.Approved &&
                            brandIds.Contains(i.Application.Campaign.BrandProfileId))
                .CountAsync(ct);

        return new AgencyStatsDto
        {
            TotalCampaigns = totalCampaigns,
            ActiveInfluencers = activeInfluencers,
            TotalSpent = 0,
            ContentPublished = contentPublished,
        };
    }

    // ── Helpers ──────────────────────────────────────────────────

    private IQueryable<Agency> QueryAgencyForUser(Guid userId) =>
        _db.Agencies
            .Where(a => a.Members.Any(m => m.UserId == userId))
            .Include(a => a.Members)
            .Include(a => a.Brands)
            .Include(a => a.LogoFile);

    private async Task<Agency?> GetAgencyForOwnerAsync(Guid userId, CancellationToken ct) =>
        await _db.Agencies
            .Include(a => a.Members)
            .Include(a => a.Brands)
            .Include(a => a.LogoFile)
            .FirstOrDefaultAsync(
                a => a.Members.Any(m => m.UserId == userId && m.Role == AgencyMemberRole.Owner), ct);

    private async Task<Guid?> GetAgencyIdForMemberAsync(Guid userId, CancellationToken ct) =>
        await _db.AgencyMembers
            .Where(m => m.UserId == userId)
            .Select(m => (Guid?)m.AgencyId)
            .FirstOrDefaultAsync(ct);

    private async Task<Guid?> GetAgencyIdForAdminAsync(Guid userId, CancellationToken ct) =>
        await _db.AgencyMembers
            .Where(m => m.UserId == userId &&
                        (m.Role == AgencyMemberRole.Owner || m.Role == AgencyMemberRole.Admin))
            .Select(m => (Guid?)m.AgencyId)
            .FirstOrDefaultAsync(ct);

    private AgencyDto ToDto(Agency a)
    {
        var request = _http.HttpContext?.Request;
        var logoUrl = a.LogoFile is null ? null
            : request is null ? $"/api/v1/files/{a.LogoFile.Id}"
            : _files.BuildPublicUrl(request, a.LogoFile);
        return new AgencyDto
        {
            Id = a.Id,
            Name = a.Name,
            Website = a.Website,
            Description = a.Description,
            LogoUrl = logoUrl,
            Plan = a.Plan.ToString(),
            MemberCount = a.Members.Count,
            BrandCount = a.Brands.Count,
            LegalName = a.LegalName,
            Inn = a.Inn,
            Kpp = a.Kpp,
            Ogrn = a.Ogrn,
            LegalAddress = a.LegalAddress,
            DirectorName = a.DirectorName,
            Phone = a.Phone,
            BankAccount = a.BankAccount,
            CorrespondentAccount = a.CorrespondentAccount,
            BankName = a.BankName,
            Bik = a.Bik,
            CreatedAt = a.CreatedAt,
        };
    }

    private static AgencyMemberDto ToMemberDto(AgencyMember m)
    {
        bool allPerms = m.CanManageFinances && m.CanManageInfluencers && m.CanManageCampaigns && m.CanViewAnalytics;
        return new()
        {
            Id = m.Id,
            UserId = m.UserId,
            FullName = m.User.Email ?? string.Empty,
            Email = m.User.Email ?? string.Empty,
            Role = m.Role.ToString(),
            Rights = allPerms ? "Full" : "Partial",
            Status = "Active",
            InvitedByName = m.InvitedByUser?.Email,
            CanManageFinances = m.CanManageFinances,
            CanManageInfluencers = m.CanManageInfluencers,
            CanManageCampaigns = m.CanManageCampaigns,
            CanViewAnalytics = m.CanViewAnalytics,
            CreatedAt = m.JoinedAt,
        };
    }

    private static AgencyMemberDto ToInvitationMemberDto(AgencyInvitation i) => new()
    {
        Id = i.Id,
        UserId = null,
        FullName = i.Email,
        Email = i.Email,
        Role = i.Role.ToString(),
        Rights = "Full",
        Status = "Invited",
        InvitedByName = i.InvitedByUser?.Email,
        CanManageFinances = true,
        CanManageInfluencers = true,
        CanManageCampaigns = true,
        CanViewAnalytics = true,
        CreatedAt = i.CreatedAt,
    };

    private static AgencyInvitationDto ToInvitationDto(AgencyInvitation i) => new()
    {
        Id = i.Id,
        Email = i.Email,
        Role = i.Role.ToString(),
        Status = i.Status.ToString(),
        ExpiresAt = i.ExpiresAt,
        CreatedAt = i.CreatedAt,
    };
}
