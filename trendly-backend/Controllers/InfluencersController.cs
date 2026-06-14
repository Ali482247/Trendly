using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Contracts.Influencers;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("influencers")]
[Authorize]
public class InfluencersController : ControllerBase
{
    private readonly IInfluencerService _svc;
    private readonly ICurrentUserAccessor _me;

    public InfluencersController(IInfluencerService svc, ICurrentUserAccessor me) { _svc = svc; _me = me; }

    [HttpGet("me")]
    [Authorize(Policy = AuthPolicies.RequireInfluencer)]
    public async Task<IActionResult> GetMine(CancellationToken ct)
    {
        var r = await _svc.GetMineAsync(_me.UserId!.Value, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 404);
    }

    [HttpPatch("me")]
    [Authorize(Policy = AuthPolicies.RequireInfluencer)]
    public async Task<IActionResult> UpdateMine(UpdateInfluencerProfileRequest req, CancellationToken ct)
    {
        var r = await _svc.UpdateMineAsync(_me.UserId!.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpGet("discover")]
    [AllowAnonymous]
    public async Task<IActionResult> Discover([FromQuery] InfluencerDiscoveryQuery q, CancellationToken ct)
        => Ok(await _svc.DiscoverAsync(q, ct));

    [HttpGet("recommended")]
    [AllowAnonymous]
    public async Task<IActionResult> Recommended([FromQuery] int limit = 10, CancellationToken ct = default)
        => Ok(await _svc.RecommendedAsync(limit, ct));

    [HttpGet("recent")]
    [AllowAnonymous]
    public async Task<IActionResult> Recent([FromQuery] int limit = 10, CancellationToken ct = default)
        => Ok(await _svc.RecentAsync(limit, ct));

    /// <summary>
    /// Compare-by-slugs. Each slug is either an InfluencerProfile.Id GUID or a social-handle.
    /// </summary>
    [HttpGet("compare")]
    [AllowAnonymous]
    public async Task<IActionResult> Compare([FromQuery] string slugs, CancellationToken ct)
    {
        var parts = (slugs ?? string.Empty).Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        return Ok(await _svc.CompareAsync(parts, ct));
    }

    [HttpGet("by-username/{username}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetByUsername(string username, CancellationToken ct)
    {
        var r = await _svc.GetByUsernameAsync(username, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 404);
    }

    [HttpGet("{slug}/demographics")]
    [AllowAnonymous]
    public async Task<IActionResult> Demographics(string slug, CancellationToken ct)
    {
        var r = await _svc.GetDemographicsAsync(slug, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 404);
    }

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var r = await _svc.GetAsync(id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 404);
    }
}
