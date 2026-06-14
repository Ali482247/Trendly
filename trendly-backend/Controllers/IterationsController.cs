using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Contracts.Collaboration;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("iterations")]
[Authorize]
public class IterationsController : ControllerBase
{
    private readonly IIterationService _svc;
    private readonly ICurrentUserAccessor _me;

    public IterationsController(IIterationService svc, ICurrentUserAccessor me) { _svc = svc; _me = me; }

    [HttpGet("by-application/{applicationId:guid}")]
    public async Task<IActionResult> List(Guid applicationId, CancellationToken ct)
        => Ok(await _svc.ListForApplicationAsync(_me.UserId!.Value, applicationId, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var r = await _svc.GetAsync(_me.UserId!.Value, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 404);
    }

    [HttpPost("start/{applicationId:guid}")]
    public async Task<IActionResult> StartNext(Guid applicationId, CancellationToken ct)
    {
        var r = await _svc.StartNextAsync(_me.UserId!.Value, applicationId, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/submit")]
    public async Task<IActionResult> Submit(Guid id, SubmitIterationRequest req, CancellationToken ct)
    {
        var r = await _svc.SubmitAsync(_me.UserId!.Value, id, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/approve")]
    public async Task<IActionResult> Approve(Guid id, ReviewIterationRequest req, CancellationToken ct)
    {
        var r = await _svc.ApproveAsync(_me.UserId!.Value, id, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/request-revision")]
    public async Task<IActionResult> RequestRevision(Guid id, ReviewIterationRequest req, CancellationToken ct)
    {
        var r = await _svc.RequestRevisionAsync(_me.UserId!.Value, id, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/reject")]
    public async Task<IActionResult> Reject(Guid id, ReviewIterationRequest req, CancellationToken ct)
    {
        var r = await _svc.RejectAsync(_me.UserId!.Value, id, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/contents")]
    public async Task<IActionResult> AddContent(Guid id, UpsertContentRequest req, CancellationToken ct)
    {
        var r = await _svc.AddContentAsync(_me.UserId!.Value, id, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpDelete("contents/{contentId:guid}")]
    public async Task<IActionResult> RemoveContent(Guid contentId, CancellationToken ct)
    {
        var r = await _svc.RemoveContentAsync(_me.UserId!.Value, contentId, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }
}
