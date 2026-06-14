using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Brands;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record BrandOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IBrandService
{
    Task<IReadOnlyList<BrandDto>> ListForUserAsync(Guid userId, CancellationToken ct = default);
    Task<BrandOutcome<BrandDto>> GetAsync(Guid userId, Guid brandId, CancellationToken ct = default);
    Task<BrandOutcome<BrandDto>> UpdateAsync(Guid userId, Guid brandId, UpdateBrandRequest req, CancellationToken ct = default);

    Task<BrandOutcome<IReadOnlyList<BrandMemberDto>>> ListMembersAsync(Guid userId, Guid brandId, CancellationToken ct = default);
    Task<BrandOutcome<BrandMemberDto>> UpdateMemberRoleAsync(Guid userId, Guid brandId, Guid memberUserId, BrandMemberRole role, CancellationToken ct = default);
    Task<BrandOutcome<object>> RemoveMemberAsync(Guid userId, Guid brandId, Guid memberUserId, CancellationToken ct = default);

    Task<BrandOutcome<BrandInvitationDto>> CreateInvitationAsync(Guid userId, Guid brandId, CreateInvitationRequest req, CancellationToken ct = default);
    Task<BrandOutcome<IReadOnlyList<BrandInvitationDto>>> ListInvitationsAsync(Guid userId, Guid brandId, CancellationToken ct = default);
    Task<BrandOutcome<object>> RevokeInvitationAsync(Guid userId, Guid brandId, Guid invitationId, CancellationToken ct = default);
    Task<BrandOutcome<BrandDto>> AcceptInvitationAsync(Guid userId, string token, CancellationToken ct = default);
    Task<BrandOutcome<object>> DeclineInvitationAsync(Guid userId, string token, CancellationToken ct = default);
    Task<IReadOnlyList<BrandInvitationDto>> ListPendingForEmailAsync(string email, CancellationToken ct = default);
}

public class BrandService : IBrandService
{
    private readonly ApplicationDbContext _db;
    private readonly IFileStorageService _files;
    private readonly IHttpContextAccessor _http;

    public BrandService(ApplicationDbContext db, IFileStorageService files, IHttpContextAccessor http)
    {
        _db = db; _files = files; _http = http;
    }

    public async Task<IReadOnlyList<BrandDto>> ListForUserAsync(Guid userId, CancellationToken ct = default)
    {
        var brands = await _db.BrandProfiles
            .Where(b => b.Members.Any(m => m.UserId == userId && m.LeftAt == null))
            .Include(b => b.ProfilePictureFile)
            .OrderBy(b => b.BrandName)
            .ToListAsync(ct);
        return brands.Select(ToDto).ToList();
    }

    public async Task<BrandOutcome<BrandDto>> GetAsync(Guid userId, Guid brandId, CancellationToken ct = default)
    {
        if (!await IsMemberAsync(userId, brandId, ct)) return new(false, "brand.forbidden", null);
        var brand = await _db.BrandProfiles.Include(b => b.ProfilePictureFile).FirstOrDefaultAsync(b => b.Id == brandId, ct);
        return brand is null ? new(false, "brand.not_found", null) : new(true, null, ToDto(brand));
    }

    public async Task<BrandOutcome<BrandDto>> UpdateAsync(Guid userId, Guid brandId, UpdateBrandRequest req, CancellationToken ct = default)
    {
        if (!await IsOwnerAsync(userId, brandId, ct)) return new(false, "brand.forbidden", null);

        var brand = await _db.BrandProfiles.FirstOrDefaultAsync(b => b.Id == brandId, ct);
        if (brand is null) return new(false, "brand.not_found", null);

        if (!string.IsNullOrWhiteSpace(req.BrandName)) brand.BrandName = req.BrandName.Trim();
        if (req.AccountType is not null) brand.AccountType = req.AccountType.Value;
        if (req.ProfilePictureFileId is not null)
        {
            var exists = await _db.Files.AnyAsync(f => f.Id == req.ProfilePictureFileId, ct);
            if (!exists) return new(false, "brand.logo_file_not_found", null);
            brand.ProfilePictureFileId = req.ProfilePictureFileId;
        }
        brand.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        var reloaded = await _db.BrandProfiles.Include(b => b.ProfilePictureFile).FirstAsync(b => b.Id == brandId, ct);
        return new(true, null, ToDto(reloaded));
    }

    public async Task<BrandOutcome<IReadOnlyList<BrandMemberDto>>> ListMembersAsync(Guid userId, Guid brandId, CancellationToken ct = default)
    {
        if (!await IsMemberAsync(userId, brandId, ct))
            return new(false, "brand.forbidden", null);

        var members = await _db.BrandProfileMembers
            .Where(m => m.BrandProfileId == brandId)
            .Include(m => m.User)
            .OrderBy(m => m.JoinedAt)
            .ToListAsync(ct);

        var dtos = members.Select(m => new BrandMemberDto
        {
            Id = m.Id,
            UserId = m.UserId,
            FullName = m.FullName,
            Email = m.User?.Email,
            Role = m.Role,
            JoinedAt = m.JoinedAt,
            LeftAt = m.LeftAt,
        }).ToList();

        return new(true, null, dtos);
    }

    public async Task<BrandOutcome<BrandMemberDto>> UpdateMemberRoleAsync(Guid userId, Guid brandId, Guid memberUserId, BrandMemberRole role, CancellationToken ct = default)
    {
        if (!await IsOwnerAsync(userId, brandId, ct)) return new(false, "brand.forbidden", null);

        var member = await _db.BrandProfileMembers
            .Include(m => m.User)
            .FirstOrDefaultAsync(m => m.BrandProfileId == brandId && m.UserId == memberUserId && m.LeftAt == null, ct);
        if (member is null) return new(false, "member.not_found", null);

        // Prevent the last owner from demoting themselves.
        if (member.Role == BrandMemberRole.Owner && role != BrandMemberRole.Owner)
        {
            var otherOwners = await _db.BrandProfileMembers
                .CountAsync(m => m.BrandProfileId == brandId && m.Role == BrandMemberRole.Owner && m.UserId != memberUserId && m.LeftAt == null, ct);
            if (otherOwners == 0) return new(false, "member.last_owner", null);
        }

        member.Role = role;
        await _db.SaveChangesAsync(ct);

        return new(true, null, new BrandMemberDto
        {
            Id = member.Id,
            UserId = member.UserId,
            FullName = member.FullName,
            Email = member.User?.Email,
            Role = member.Role,
            JoinedAt = member.JoinedAt,
            LeftAt = member.LeftAt,
        });
    }

    public async Task<BrandOutcome<object>> RemoveMemberAsync(Guid userId, Guid brandId, Guid memberUserId, CancellationToken ct = default)
    {
        // Owner can remove anyone; anyone can remove themselves.
        var isOwner = await IsOwnerAsync(userId, brandId, ct);
        var selfRemoval = userId == memberUserId;
        if (!isOwner && !selfRemoval) return new(false, "brand.forbidden", null);

        var member = await _db.BrandProfileMembers
            .FirstOrDefaultAsync(m => m.BrandProfileId == brandId && m.UserId == memberUserId && m.LeftAt == null, ct);
        if (member is null) return new(false, "member.not_found", null);

        if (member.Role == BrandMemberRole.Owner)
        {
            var otherOwners = await _db.BrandProfileMembers
                .CountAsync(m => m.BrandProfileId == brandId && m.Role == BrandMemberRole.Owner && m.UserId != memberUserId && m.LeftAt == null, ct);
            if (otherOwners == 0) return new(false, "member.last_owner", null);
        }

        member.LeftAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return new(true, null, new object());
    }

    public async Task<BrandOutcome<BrandInvitationDto>> CreateInvitationAsync(Guid userId, Guid brandId, CreateInvitationRequest req, CancellationToken ct = default)
    {
        if (!await IsOwnerAsync(userId, brandId, ct)) return new(false, "brand.forbidden", null);

        var email = req.Email.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email)) return new(false, "invite.email_required", null);

        await _db.BrandInvitations
            .Where(i => i.BrandProfileId == brandId && i.Email == email && i.Status == InvitationStatus.Pending)
            .ExecuteUpdateAsync(u => u.SetProperty(x => x.Status, InvitationStatus.Revoked), ct);

        var token = GenerateToken();
        var invite = new BrandInvitation
        {
            Id = Guid.NewGuid(),
            BrandProfileId = brandId,
            InvitedByUserId = userId,
            Email = email,
            TokenHash = HashToken(token),
            Role = req.Role,
            Status = InvitationStatus.Pending,
            ExpiresAt = DateTime.UtcNow.AddDays(7),
        };
        _db.BrandInvitations.Add(invite);
        await _db.SaveChangesAsync(ct);

        var brand = await _db.BrandProfiles.FirstAsync(b => b.Id == brandId, ct);
        return new(true, null, ToDto(invite, brand, token));
    }

    public async Task<BrandOutcome<IReadOnlyList<BrandInvitationDto>>> ListInvitationsAsync(Guid userId, Guid brandId, CancellationToken ct = default)
    {
        if (!await IsMemberAsync(userId, brandId, ct)) return new(false, "brand.forbidden", null);

        var invites = await _db.BrandInvitations
            .Include(i => i.BrandProfile)
            .Where(i => i.BrandProfileId == brandId)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync(ct);

        return new(true, null, invites.Select(i => ToDto(i, i.BrandProfile, token: null)).ToList());
    }

    public async Task<BrandOutcome<object>> RevokeInvitationAsync(Guid userId, Guid brandId, Guid invitationId, CancellationToken ct = default)
    {
        if (!await IsOwnerAsync(userId, brandId, ct)) return new(false, "brand.forbidden", null);
        var invite = await _db.BrandInvitations.FirstOrDefaultAsync(i => i.Id == invitationId && i.BrandProfileId == brandId, ct);
        if (invite is null) return new(false, "invite.not_found", null);
        if (invite.Status != InvitationStatus.Pending) return new(false, "invite.not_pending", null);

        invite.Status = InvitationStatus.Revoked;
        invite.RespondedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return new(true, null, new object());
    }

    public async Task<BrandOutcome<BrandDto>> AcceptInvitationAsync(Guid userId, string token, CancellationToken ct = default)
    {
        var hash = HashToken(token);
        var invite = await _db.BrandInvitations
            .Include(i => i.BrandProfile)
            .FirstOrDefaultAsync(i => i.TokenHash == hash, ct);

        if (invite is null) return new(false, "invite.invalid", null);
        if (invite.Status != InvitationStatus.Pending) return new(false, "invite.not_pending", null);
        if (invite.ExpiresAt < DateTime.UtcNow)
        {
            invite.Status = InvitationStatus.Expired;
            await _db.SaveChangesAsync(ct);
            return new(false, "invite.expired", null);
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user is null) return new(false, "user.not_found", null);

        if (!string.Equals(user.Email, invite.Email, StringComparison.OrdinalIgnoreCase))
            return new(false, "invite.email_mismatch", null);

        var existing = await _db.BrandProfileMembers
            .FirstOrDefaultAsync(m => m.BrandProfileId == invite.BrandProfileId && m.UserId == userId, ct);

        if (existing is null)
        {
            _db.BrandProfileMembers.Add(new BrandProfileMember
            {
                Id = Guid.NewGuid(),
                BrandProfileId = invite.BrandProfileId,
                UserId = userId,
                FullName = user.Email ?? user.PhoneNumber ?? "Member",
                Role = invite.Role,
                InvitedByUserId = invite.InvitedByUserId,
                JoinedAt = DateTime.UtcNow,
            });
        }
        else if (existing.LeftAt is not null)
        {
            existing.LeftAt = null;
            existing.Role = invite.Role;
        }

        invite.Status = InvitationStatus.Accepted;
        invite.RespondedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        var brand = await _db.BrandProfiles.Include(b => b.ProfilePictureFile).FirstAsync(b => b.Id == invite.BrandProfileId, ct);
        return new(true, null, ToDto(brand));
    }

    public async Task<BrandOutcome<object>> DeclineInvitationAsync(Guid userId, string token, CancellationToken ct = default)
    {
        var hash = HashToken(token);
        var invite = await _db.BrandInvitations.FirstOrDefaultAsync(i => i.TokenHash == hash, ct);
        if (invite is null) return new(false, "invite.invalid", null);
        if (invite.Status != InvitationStatus.Pending) return new(false, "invite.not_pending", null);

        invite.Status = InvitationStatus.Declined;
        invite.RespondedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        _ = userId; // kept for symmetry/auditing
        return new(true, null, new object());
    }

    public async Task<IReadOnlyList<BrandInvitationDto>> ListPendingForEmailAsync(string email, CancellationToken ct = default)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var invites = await _db.BrandInvitations
            .Include(i => i.BrandProfile)
            .Where(i => i.Email == normalized && i.Status == InvitationStatus.Pending && i.ExpiresAt > DateTime.UtcNow)
            .ToListAsync(ct);
        return invites.Select(i => ToDto(i, i.BrandProfile, token: null)).ToList();
    }

    // -------------------- helpers --------------------

    private async Task<bool> IsMemberAsync(Guid userId, Guid brandId, CancellationToken ct) =>
        await _db.BrandProfileMembers.AnyAsync(m => m.BrandProfileId == brandId && m.UserId == userId && m.LeftAt == null, ct);

    private async Task<bool> IsOwnerAsync(Guid userId, Guid brandId, CancellationToken ct) =>
        await _db.BrandProfileMembers.AnyAsync(m => m.BrandProfileId == brandId && m.UserId == userId && m.LeftAt == null && m.Role == BrandMemberRole.Owner, ct);

    private BrandDto ToDto(BrandProfile b) => new()
    {
        Id = b.Id,
        BrandName = b.BrandName,
        AccountType = b.AccountType,
        ProfilePictureUrl = b.ProfilePictureFile is null ? null : BuildFileUrl(b.ProfilePictureFile),
        CreatedAt = b.CreatedAt,
    };

    private BrandInvitationDto ToDto(BrandInvitation i, BrandProfile? brand, string? token) => new()
    {
        Id = i.Id,
        BrandProfileId = i.BrandProfileId,
        BrandName = brand?.BrandName ?? string.Empty,
        Email = i.Email,
        Role = i.Role,
        Status = i.Status,
        ExpiresAt = i.ExpiresAt,
        CreatedAt = i.CreatedAt,
        Token = token,
    };

    private string BuildFileUrl(Models.File f)
    {
        var request = _http.HttpContext?.Request;
        if (request is null) return $"/api/v1/files/{f.Id}";
        return _files.BuildPublicUrl(request, f);
    }

    private static string GenerateToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(32);
        return Convert.ToBase64String(bytes).Replace("+", "-").Replace("/", "_").Replace("=", "");
    }

    private static string HashToken(string token)
    {
        using var sha = SHA256.Create();
        return Convert.ToHexString(sha.ComputeHash(System.Text.Encoding.UTF8.GetBytes(token)));
    }
}
