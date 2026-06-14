using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Contracts.MyInfluencer;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("my-influencers")]
[Authorize]
public class MyInfluencersController : ControllerBase
{
    private readonly IMyInfluencerService _svc;
    private readonly ICurrentUserAccessor _me;

    public MyInfluencersController(IMyInfluencerService svc, ICurrentUserAccessor me)
    {
        _svc = svc; _me = me;
    }

    [HttpGet("{profileId:guid}/overview")]
    public async Task<IActionResult> GetOverview(Guid profileId, CancellationToken ct)
    {
        var result = await _svc.GetOverviewAsync(_me.UserId!.Value, profileId, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("{profileId:guid}/contract")]
    public async Task<IActionResult> GetContract(Guid profileId, CancellationToken ct)
    {
        var result = await _svc.GetContractAsync(_me.UserId!.Value, profileId, ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("{profileId:guid}/contract/propose")]
    public async Task<IActionResult> ProposeChange(
        Guid profileId,
        [FromBody] ProposeContractChangeRequest req,
        CancellationToken ct)
    {
        var (success, error) = await _svc.ProposeContractChangeAsync(_me.UserId!.Value, profileId, req, ct);
        return success ? Ok() : Problem(error, statusCode: 400);
    }

    [HttpGet("{profileId:guid}/history")]
    public async Task<IActionResult> GetHistory(Guid profileId, CancellationToken ct)
    {
        var result = await _svc.GetHistoryAsync(_me.UserId!.Value, profileId, ct);
        return Ok(result);
    }

    [HttpGet("{profileId:guid}/campaigns")]
    public async Task<IActionResult> GetCampaigns(Guid profileId, CancellationToken ct)
    {
        var result = await _svc.GetCampaignsAsync(_me.UserId!.Value, profileId, ct);
        return result is null ? NotFound() : Ok(result);
    }
}
