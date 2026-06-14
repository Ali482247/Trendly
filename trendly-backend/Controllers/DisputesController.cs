using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Contracts.Disputes;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("disputes")]
[Authorize]
public class DisputesController : ControllerBase
{
    private readonly IDisputeService _svc;
    private readonly ICurrentUserAccessor _me;

    public DisputesController(IDisputeService svc, ICurrentUserAccessor me) { _svc = svc; _me = me; }

    [HttpPost]
    public async Task<IActionResult> Open(OpenDisputeRequest req, CancellationToken ct)
    {
        var r = await _svc.OpenAsync(_me.UserId!.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpGet("mine")]
    public async Task<IActionResult> Mine(CancellationToken ct)
        => Ok(await _svc.ListMineAsync(_me.UserId!.Value, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var r = await _svc.GetAsync(_me.UserId!.Value, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 404);
    }

    [HttpPost("{id:guid}/take")]
    [Authorize(Policy = AuthPolicies.RequireAdmin)]
    public async Task<IActionResult> Take(Guid id, CancellationToken ct)
    {
        var r = await _svc.TakeAsync(_me.UserId!.Value, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/resolve")]
    [Authorize(Policy = AuthPolicies.RequireAdmin)]
    public async Task<IActionResult> Resolve(Guid id, ResolveDisputeRequest req, CancellationToken ct)
    {
        var r = await _svc.ResolveAsync(_me.UserId!.Value, id, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }
}
