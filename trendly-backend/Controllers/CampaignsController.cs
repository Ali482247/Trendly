using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Contracts.Campaigns;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("campaigns")]
[Authorize]
public class CampaignsController : ControllerBase
{
    private readonly ICampaignService _svc;
    private readonly ICurrentUserAccessor _me;

    public CampaignsController(ICampaignService svc, ICurrentUserAccessor me) { _svc = svc; _me = me; }

    [HttpGet]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> ListMine([FromQuery] CampaignListQuery q, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        return Ok(await _svc.ListForBrandAsync(uid.Value, q, ct));
    }

    [HttpGet("discover")]
    [AllowAnonymous]
    public async Task<IActionResult> Discover([FromQuery] CampaignDiscoveryQuery q, CancellationToken ct)
        => Ok(await _svc.DiscoverAsync(q, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var uid = _me.UserId ?? Guid.Empty;
        var r = await _svc.GetAsync(uid, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 403);
    }

    [HttpPost]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> Create(UpsertCampaignRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.CreateAsync(uid.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPatch("{id:guid}")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> Update(Guid id, UpsertCampaignRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.UpdateAsync(uid.Value, id, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.DeleteAsync(uid.Value, id, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/publish")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public Task<IActionResult> Publish(Guid id, CancellationToken ct) => Transition(_svc.PublishAsync, id, ct);

    [HttpPost("{id:guid}/pause")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public Task<IActionResult> Pause(Guid id, CancellationToken ct) => Transition(_svc.PauseAsync, id, ct);

    [HttpPost("{id:guid}/resume")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public Task<IActionResult> Resume(Guid id, CancellationToken ct) => Transition(_svc.ResumeAsync, id, ct);

    [HttpPost("{id:guid}/cancel")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public Task<IActionResult> Cancel(Guid id, CancellationToken ct) => Transition(_svc.CancelAsync, id, ct);

    [HttpPost("{id:guid}/complete")]
    [Authorize(Policy = AuthPolicies.RequireBrand)]
    public Task<IActionResult> Complete(Guid id, CancellationToken ct) => Transition(_svc.CompleteAsync, id, ct);

    private async Task<IActionResult> Transition(Func<Guid, Guid, CancellationToken, Task<CampaignOutcome<CampaignDto>>> fn, Guid id, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await fn(uid.Value, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }
}
