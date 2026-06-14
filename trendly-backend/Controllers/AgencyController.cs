using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Trendly.Authorization;
using Trendly.Contracts.Agency;
using Trendly.Data;
using Trendly.Models;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("agency")]
[Authorize]
public class AgencyController : ControllerBase
{
    private readonly IAgencyService _svc;
    private readonly ICurrentUserAccessor _me;
    private readonly ApplicationDbContext _db;

    public AgencyController(IAgencyService svc, ICurrentUserAccessor me, ApplicationDbContext db)
    {
        _svc = svc; _me = me; _db = db;
    }

    /// <summary>Get the agency the current user belongs to.</summary>
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var agency = await _svc.GetForUserAsync(_me.UserId!.Value, ct);
        return agency is null ? NotFound() : Ok(agency);
    }

    /// <summary>Get dashboard stats for the current user's agency.</summary>
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats(CancellationToken ct)
    {
        var stats = await _svc.GetStatsAsync(_me.UserId!.Value, ct);
        return Ok(stats);
    }

    /// <summary>Create a new agency (caller becomes Owner).</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAgencyRequest req, CancellationToken ct)
    {
        var r = await _svc.CreateAsync(_me.UserId!.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    /// <summary>Update agency profile (Owner/Admin only).</summary>
    [HttpPatch]
    public async Task<IActionResult> Update([FromBody] UpdateAgencyRequest req, CancellationToken ct)
    {
        var r = await _svc.UpdateAsync(_me.UserId!.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    // ── Members ──────────────────────────────────────────────────

    [HttpGet("members")]
    public async Task<IActionResult> ListMembers(CancellationToken ct)
    {
        var r = await _svc.ListMembersAsync(_me.UserId!.Value, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 403);
    }

    [HttpDelete("members/{memberUserId:guid}")]
    public async Task<IActionResult> RemoveMember(Guid memberUserId, CancellationToken ct)
    {
        var r = await _svc.RemoveMemberAsync(_me.UserId!.Value, memberUserId, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPatch("members/{memberId:guid}/permissions")]
    public async Task<IActionResult> UpdateMemberPermissions(
        Guid memberId,
        [FromBody] UpdateMemberPermissionsRequest req,
        CancellationToken ct)
    {
        var r = await _svc.UpdateMemberPermissionsAsync(_me.UserId!.Value, memberId, req, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPatch("members/{memberUserId:guid}/role")]
    public async Task<IActionResult> UpdateMemberRole(
        Guid memberUserId,
        [FromBody] UpdateMemberRoleRequest req,
        CancellationToken ct)
    {
        if (!Enum.TryParse<AgencyMemberRole>(req.Role, ignoreCase: true, out var role))
            return BadRequest("Invalid role value.");

        var r = await _svc.UpdateMemberRoleAsync(_me.UserId!.Value, memberUserId, role, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }

    // ── Invitations ───────────────────────────────────────────────

    [HttpGet("invitations")]
    public async Task<IActionResult> ListInvitations(CancellationToken ct)
    {
        var r = await _svc.ListInvitationsAsync(_me.UserId!.Value, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 403);
    }

    [HttpPost("invitations")]
    public async Task<IActionResult> Invite([FromBody] InviteMemberRequest req, CancellationToken ct)
    {
        var r = await _svc.InviteMemberAsync(_me.UserId!.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpDelete("invitations/{invitationId:guid}")]
    public async Task<IActionResult> RevokeInvitation(Guid invitationId, CancellationToken ct)
    {
        var r = await _svc.RevokeInvitationAsync(_me.UserId!.Value, invitationId, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }

    // ── User lookup ───────────────────────────────────────────────

    [HttpGet("users/lookup")]
    public async Task<IActionResult> LookupUser([FromQuery] string email, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(email)) return BadRequest();

        var user = await _db.Users
            .Include(u => u.BrandMemberships).ThenInclude(bm => bm.BrandProfile)
            .FirstOrDefaultAsync(u => u.Email == email.Trim().ToLowerInvariant(), ct);

        if (user is null) return NotFound();

        var companyName = user.BrandMemberships
            .Select(bm => bm.BrandProfile?.BrandName)
            .FirstOrDefault(n => n != null);

        return Ok(new UserLookupDto
        {
            Id = user.Id,
            Name = companyName ?? user.Email ?? email,
            Email = user.Email ?? email,
            IsVerified = user.EmailVerifiedAt.HasValue || user.PhoneVerifiedAt.HasValue,
            CompanyName = companyName,
        });
    }
}
