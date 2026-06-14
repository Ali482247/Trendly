using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Contracts.Wallet;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("wallet")]
[Authorize]
public class WalletController : ControllerBase
{
    private readonly IWalletService _svc;
    private readonly ICurrentUserAccessor _me;

    public WalletController(IWalletService svc, ICurrentUserAccessor me) { _svc = svc; _me = me; }

    [HttpGet("balance")]
    public async Task<IActionResult> Balance(CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        return Ok(await _svc.GetBalanceAsync(uid.Value, ct));
    }

    [HttpGet("transactions")]
    public async Task<IActionResult> Transactions([FromQuery] string? direction, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        return Ok(await _svc.GetHistoryAsync(uid.Value, direction, ct));
    }

    [HttpPost("topups")]
    public async Task<IActionResult> TopUp(TopUpRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.RequestTopUpAsync(uid.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("withdrawals")]
    public async Task<IActionResult> Withdraw(WithdrawRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.RequestWithdrawalAsync(uid.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }
}
