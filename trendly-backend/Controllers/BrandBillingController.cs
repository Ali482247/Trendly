using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Contracts.Brands;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("brand/billing")]
[Authorize(Policy = AuthPolicies.RequireBrand)]
public class BrandBillingController : ControllerBase
{
    private readonly IBrandBillingService _svc;
    private readonly ICurrentUserAccessor _me;

    public BrandBillingController(IBrandBillingService svc, ICurrentUserAccessor me) { _svc = svc; _me = me; }

    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.GetForUserAsync(uid.Value, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 404);
    }

    [HttpPut]
    public async Task<IActionResult> Upsert(BrandBillingProfileDto req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.UpsertForUserAsync(uid.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }
}
