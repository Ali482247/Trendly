using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Contracts.Analytics;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("analytics")]
[Authorize(Policy = AuthPolicies.RequireBrand)]
public class AnalyticsController : ControllerBase
{
    private readonly IAnalyticsService _svc;
    private readonly ICurrentUserAccessor _me;

    public AnalyticsController(IAnalyticsService svc, ICurrentUserAccessor me)
    {
        _svc = svc;
        _me = me;
    }

    [HttpGet("projects")]
    public async Task<IActionResult> Projects(CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        return Ok(await _svc.ListProjectsAsync(uid.Value, ct));
    }

    [HttpGet("templates")]
    public async Task<IActionResult> GetTemplates(CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        return Ok(await _svc.ListTemplatesAsync(uid.Value, ct));
    }

    [HttpPost("templates")]
    public async Task<IActionResult> SaveTemplate(UpsertAnalyticsTemplateRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var result = await _svc.SaveTemplateAsync(uid.Value, req, ct);
        return result.Success ? Ok(result.Value) : Problem(result.ErrorCode, statusCode: 400);
    }
}
