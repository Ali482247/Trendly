using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("agency")]
[Authorize]
public class AgencyCampaignsController : ControllerBase
{
    private readonly IAgencyCampaignsService _svc;
    private readonly ICurrentUserAccessor _me;

    public AgencyCampaignsController(IAgencyCampaignsService svc, ICurrentUserAccessor me)
    {
        _svc = svc;
        _me = me;
    }

    [HttpGet("active-campaigns")]
    public async Task<IActionResult> GetActiveCampaigns(CancellationToken ct)
    {
        var result = await _svc.GetActiveCampaignsAsync(_me.UserId!.Value, ct);
        return Ok(result);
    }

    [HttpGet("applications")]
    public async Task<IActionResult> GetAllApplications(CancellationToken ct)
    {
        var result = await _svc.GetAllApplicationsAsync(_me.UserId!.Value, ct);
        return Ok(result);
    }

    [HttpGet("applications/pending")]
    public async Task<IActionResult> GetPendingApplications(CancellationToken ct)
    {
        var result = await _svc.GetPendingApplicationsAsync(_me.UserId!.Value, ct);
        return Ok(result);
    }

    [HttpGet("content")]
    public async Task<IActionResult> GetContent(CancellationToken ct)
    {
        var result = await _svc.GetContentAsync(_me.UserId!.Value, ct);
        return Ok(result);
    }
}
