using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Me;
using Trendly.Contracts.Users;
using Trendly.Data;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("users/me")]
[Authorize]
public class MeController : ControllerBase
{
    private readonly IAuthService _auth;
    private readonly ApplicationDbContext _db;

    public MeController(IAuthService auth, ApplicationDbContext db) { _auth = auth; _db = db; }

    [HttpGet]
    public async Task<ActionResult<UserDto>> Get(CancellationToken ct)
    {
        var userId = CurrentUserId();
        if (userId is null) return Unauthorized();

        var dto = await _auth.GetUserDtoAsync(userId.Value, ct);
        return dto is null ? NotFound() : Ok(dto);
    }

    [HttpPatch("locale")]
    public async Task<ActionResult<UserDto>> UpdateLocale([FromBody] UpdateLocaleRequest req, CancellationToken ct)
    {
        var userId = CurrentUserId();
        if (userId is null) return Unauthorized();

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId.Value, ct);
        if (user is null) return NotFound();

        user.Locale = req.Locale;
        user.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        var dto = await _auth.GetUserDtoAsync(user.Id, ct);
        return Ok(dto);
    }

    private Guid? CurrentUserId()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(raw, out var id) ? id : null;
    }
}
