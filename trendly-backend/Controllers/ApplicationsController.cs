using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Contracts.Collaboration;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("applications")]
[Authorize]
public class ApplicationsController : ControllerBase
{
    private readonly IApplicationService _svc;
    private readonly ICurrentUserAccessor _me;

    public ApplicationsController(IApplicationService svc, ICurrentUserAccessor me) { _svc = svc; _me = me; }

    [HttpPost("apply")]
    [Authorize(Policy = AuthPolicies.RequireInfluencer)]
    public async Task<IActionResult> Apply(ApplyToCampaignRequest req, CancellationToken ct)
    {
        var uid = _me.UserId!.Value;
        var r = await _svc.ApplyAsync(uid, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("apply-behalf")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> ApplyBehalf(ApplyBehalfRequest req, CancellationToken ct)
    {
        var r = await _svc.ApplyBehalfAsync(req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("invite")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> Invite(InviteInfluencerRequest req, CancellationToken ct)
    {
        var uid = _me.UserId!.Value;
        var r = await _svc.InviteAsync(uid, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var uid = _me.UserId!.Value;
        var r = await _svc.GetAsync(uid, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 404);
    }

    [HttpGet("mine")]
    [Authorize(Policy = AuthPolicies.RequireInfluencer)]
    public async Task<IActionResult> Mine([FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => Ok(await _svc.ListForInfluencerAsync(_me.UserId!.Value, page, pageSize, ct));

    [HttpGet("by-campaign/{campaignId:guid}")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> ByCampaign(Guid campaignId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => Ok(await _svc.ListForCampaignAsync(_me.UserId!.Value, campaignId, page, pageSize, ct));

    [HttpPost("{id:guid}/accept")]
    public async Task<IActionResult> Accept(Guid id, CancellationToken ct)
    {
        var r = await _svc.AcceptAsync(_me.UserId!.Value, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/reject")]
    public async Task<IActionResult> Reject(Guid id, CancellationToken ct)
    {
        var r = await _svc.RejectAsync(_me.UserId!.Value, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/withdraw")]
    public async Task<IActionResult> Withdraw(Guid id, CancellationToken ct)
    {
        var r = await _svc.WithdrawAsync(_me.UserId!.Value, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/complete")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> Complete(Guid id, CancellationToken ct)
    {
        var r = await _svc.CompleteAsync(_me.UserId!.Value, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }
}
