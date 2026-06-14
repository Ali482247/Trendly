using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Contracts.Companies;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("company-profiles")]
[Authorize(Policy = AuthPolicies.RequireBrand)]
public class CompanyProfilesController : ControllerBase
{
    private readonly ICompanyProfileService _svc;
    private readonly ICurrentUserAccessor _me;

    public CompanyProfilesController(ICompanyProfileService svc, ICurrentUserAccessor me) { _svc = svc; _me = me; }

    [HttpGet]
    public async Task<IActionResult> List([FromQuery] Guid brandId, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.ListAsync(uid.Value, brandId, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 403);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.GetAsync(uid.Value, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 404);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateCompanyProfileRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.CreateAsync(uid.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, UpdateCompanyProfileRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.UpdateAsync(uid.Value, id, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.DeleteAsync(uid.Value, id, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }
}
