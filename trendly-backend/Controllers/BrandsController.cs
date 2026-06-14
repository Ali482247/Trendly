using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Contracts.Brands;
using Trendly.Models;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("brands")]
[Authorize]
public class BrandsController : ControllerBase
{
    private readonly IBrandService _brands;
    private readonly ICurrentUserAccessor _me;

    public BrandsController(IBrandService brands, ICurrentUserAccessor me) { _brands = brands; _me = me; }

    [HttpGet]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        return Ok(await _brands.ListForUserAsync(uid.Value, ct));
    }

    [HttpGet("{brandId:guid}")]
    public async Task<IActionResult> Get(Guid brandId, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _brands.GetAsync(uid.Value, brandId, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 403);
    }

    [HttpPatch("{brandId:guid}")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> Update(Guid brandId, UpdateBrandRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _brands.UpdateAsync(uid.Value, brandId, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpGet("{brandId:guid}/members")]
    public async Task<IActionResult> ListMembers(Guid brandId, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _brands.ListMembersAsync(uid.Value, brandId, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 403);
    }

    [HttpPatch("{brandId:guid}/members/{memberUserId:guid}/role")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> UpdateMemberRole(Guid brandId, Guid memberUserId, UpdateMemberRoleRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _brands.UpdateMemberRoleAsync(uid.Value, brandId, memberUserId, req.Role, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpDelete("{brandId:guid}/members/{memberUserId:guid}")]
    public async Task<IActionResult> RemoveMember(Guid brandId, Guid memberUserId, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _brands.RemoveMemberAsync(uid.Value, brandId, memberUserId, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpGet("{brandId:guid}/invitations")]
    public async Task<IActionResult> ListInvitations(Guid brandId, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _brands.ListInvitationsAsync(uid.Value, brandId, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 403);
    }

    [HttpPost("{brandId:guid}/invitations")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> CreateInvitation(Guid brandId, CreateInvitationRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _brands.CreateInvitationAsync(uid.Value, brandId, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpDelete("{brandId:guid}/invitations/{invitationId:guid}")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> RevokeInvitation(Guid brandId, Guid invitationId, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _brands.RevokeInvitationAsync(uid.Value, brandId, invitationId, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }

    public record InvitationActionRequest(string Token);

    [HttpPost("invitations/accept")]
    public async Task<IActionResult> Accept(InvitationActionRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _brands.AcceptInvitationAsync(uid.Value, req.Token, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("invitations/decline")]
    public async Task<IActionResult> Decline(InvitationActionRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _brands.DeclineInvitationAsync(uid.Value, req.Token, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }
}
