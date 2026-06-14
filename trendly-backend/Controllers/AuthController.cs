using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Contracts.Auth;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;

    public AuthController(IAuthService auth) { _auth = auth; }

    [HttpPost("signup")]
    [AllowAnonymous]
    public async Task<IActionResult> Signup(SignupRequest req, CancellationToken ct)
    {
        var result = await _auth.SignupAsync(req, ct);
        return result.Success ? Ok(result.Value) : Problem(result.ErrorCode, statusCode: 400);
    }

    [HttpPost("verify")]
    [AllowAnonymous]
    public async Task<IActionResult> Verify(VerifyRequest req, CancellationToken ct)
    {
        var result = await _auth.VerifySignupAsync(req, ct);
        return result.Success ? Ok(result.Value) : Problem(result.ErrorCode, statusCode: 400);
    }

    [HttpPost("resend")]
    [AllowAnonymous]
    public async Task<IActionResult> Resend(ResendCodeRequest req, CancellationToken ct)
    {
        var result = await _auth.ResendCodeAsync(req, ct);
        return result.Success ? Ok(result.Value) : Problem(result.ErrorCode, statusCode: 400);
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login(LoginRequest req, CancellationToken ct)
    {
        var result = await _auth.LoginAsync(req, Request.Headers.UserAgent.ToString(), HttpContext.Connection.RemoteIpAddress?.ToString(), ct);
        return result.Success ? Ok(result.Value) : Problem(result.ErrorCode, statusCode: 401);
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<IActionResult> Refresh(RefreshRequest req, CancellationToken ct)
    {
        var result = await _auth.RefreshAsync(req.RefreshToken, Request.Headers.UserAgent.ToString(), HttpContext.Connection.RemoteIpAddress?.ToString(), ct);
        return result.Success ? Ok(result.Value) : Problem(result.ErrorCode, statusCode: 401);
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    public async Task<IActionResult> Logout(LogoutRequest req, CancellationToken ct)
    {
        await _auth.LogoutAsync(req.RefreshToken, ct);
        return NoContent();
    }

    [HttpPost("forgot-password")]
    [AllowAnonymous]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordRequest req, CancellationToken ct)
    {
        var result = await _auth.ForgotPasswordAsync(req.Target, ct);
        return Ok(result.Value);
    }

    [HttpPost("reset-password")]
    [AllowAnonymous]
    public async Task<IActionResult> ResetPassword(ResetPasswordRequest req, CancellationToken ct)
    {
        var result = await _auth.ResetPasswordAsync(req, ct);
        return result.Success ? NoContent() : Problem(result.ErrorCode, statusCode: 400);
    }
}
