using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using Trendly.Authorization;
using Trendly.Contracts.Social;
using Trendly.Options;
using Trendly.Services;
using Trendly.Services.Social;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.Extensions.Options;

namespace Trendly.Controllers;

[ApiController]
[Route("social")]
[Authorize]
public class SocialController : ControllerBase
{
    private readonly ISocialAccountService _social;
    private readonly ISsoConnectionService _sso;
    private readonly ICurrentUserAccessor _me;
    private readonly ISocialOAuthRegistry _oauth;
    private readonly IConfiguration _config;
    private readonly IOptionsMonitor<JwtOptions> _jwt;

    public SocialController(
        ISocialAccountService social,
        ISsoConnectionService sso,
        ICurrentUserAccessor me,
        ISocialOAuthRegistry oauth,
        IConfiguration config,
        IOptionsMonitor<JwtOptions> jwt)
    {
        _social = social; _sso = sso; _me = me; _oauth = oauth; _config = config; _jwt = jwt;
    }

    [HttpGet("accounts")]
    [Authorize(Policy = AuthPolicies.RequireInfluencer)]
    public async Task<IActionResult> ListAccounts(CancellationToken ct)
        => Ok(await _social.ListMineAsync(_me.UserId!.Value, ct));

    [HttpPost("accounts/connect")]
    [Authorize(Policy = AuthPolicies.RequireInfluencer)]
    public async Task<IActionResult> Connect(ConnectSocialAccountRequest req, CancellationToken ct)
    {
        var r = await _social.ConnectAsync(_me.UserId!.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpDelete("accounts/{id:guid}")]
    [Authorize(Policy = AuthPolicies.RequireInfluencer)]
    public async Task<IActionResult> Disconnect(Guid id, CancellationToken ct)
    {
        var r = await _social.DisconnectAsync(_me.UserId!.Value, id, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }

    /// <summary>
    /// Provider-agnostic OAuth start. Returns the provider's authorization URL the
    /// frontend should open. The state token round-trips through the callback so the
    /// user identity can be recovered without a session cookie.
    /// </summary>
    [HttpGet("oauth/{provider}/start")]
    [Authorize(Policy = AuthPolicies.RequireInfluencer)]
    public IActionResult OAuthStart([FromRoute] string provider, [FromQuery] string? returnTo)
    {
        if (!_oauth.TryParseProvider(provider, out var parsed))
            return Problem("social.unknown_provider", statusCode: 400);

        var strategy = _oauth.Resolve(parsed);
        if (strategy is null) return Problem("social.provider_unsupported", statusCode: 400);

        var redirectUri = BuildCallbackUri(provider);
        var state = IssueState(_me.UserId!.Value, returnTo);
        var url = strategy.BuildAuthorizationUrl(redirectUri, state);
        return Ok(new { url });
    }

    /// <summary>
    /// Provider-agnostic OAuth callback. Exchanges the auth code for tokens, persists
    /// the social account on the initiating influencer's profile (recovered from the
    /// signed state), and redirects the user back to the FE with a status hint.
    /// </summary>
    [HttpGet("oauth/{provider}/callback")]
    [AllowAnonymous]
    public async Task<IActionResult> OAuthCallback(
        [FromRoute] string provider,
        [FromQuery] string code,
        [FromQuery] string state,
        CancellationToken ct)
    {
        if (!_oauth.TryParseProvider(provider, out var parsed))
            return Problem("social.unknown_provider", statusCode: 400);

        var (userId, returnTo) = ParseState(state);
        if (userId is null) return Problem("social.invalid_state", statusCode: 400);

        var strategy = _oauth.Resolve(parsed);
        if (strategy is null) return Problem("social.provider_unsupported", statusCode: 400);

        var redirectUri = BuildCallbackUri(provider);
        var connectReq = await strategy.ExchangeAsync(code, redirectUri, ct);
        if (connectReq is null) return Redirect(BuildReturnUri(returnTo, provider, "error"));

        var result = await _social.ConnectAsync(userId.Value, connectReq, ct);
        return Redirect(BuildReturnUri(returnTo, provider, result.Success ? "ok" : "error"));
    }

    private string BuildCallbackUri(string provider)
    {
        var configured = _config["Social:CallbackBaseUrl"];
        var basePart = string.IsNullOrEmpty(configured)
            ? $"{Request.Scheme}://{Request.Host}"
            : configured.TrimEnd('/');
        return $"{basePart}/api/v1/social/oauth/{provider.ToLowerInvariant()}/callback";
    }

    private static string BuildReturnUri(string? returnTo, string provider, string status)
    {
        var target = string.IsNullOrWhiteSpace(returnTo) ? "/profile" : returnTo!;
        var separator = target.Contains('?') ? "&" : "?";
        return $"{target}{separator}connected={Uri.EscapeDataString(provider.ToLowerInvariant())}&status={status}";
    }

    private string IssueState(Guid userId, string? returnTo)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.CurrentValue.Key));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, userId.ToString()),
            new("nonce", Convert.ToHexString(RandomNumberGenerator.GetBytes(8))),
        };
        if (!string.IsNullOrWhiteSpace(returnTo)) claims.Add(new Claim("rt", returnTo));
        var token = new JwtSecurityToken(
            issuer: _jwt.CurrentValue.Issuer,
            audience: _jwt.CurrentValue.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(15),
            signingCredentials: creds);
        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private (Guid? userId, string? returnTo) ParseState(string state)
    {
        try
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.CurrentValue.Key));
            var handler = new JwtSecurityTokenHandler();
            var principal = handler.ValidateToken(state, new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = _jwt.CurrentValue.Issuer,
                ValidateAudience = true,
                ValidAudience = _jwt.CurrentValue.Audience,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = key,
                ValidateLifetime = true,
                ClockSkew = TimeSpan.FromSeconds(30),
            }, out _);
            var sub = principal.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(sub, out var userId)) return (null, null);
            var rt = principal.FindFirstValue("rt");
            return (userId, rt);
        }
        catch
        {
            return (null, null);
        }
    }

    [HttpGet("sso")]
    public async Task<IActionResult> ListSso(CancellationToken ct)
        => Ok(await _sso.ListMineAsync(_me.UserId!.Value, ct));

    [HttpPost("sso")]
    public async Task<IActionResult> UpsertSso(UpsertSsoConnectionRequest req, CancellationToken ct)
    {
        var r = await _sso.UpsertAsync(_me.UserId!.Value, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpDelete("sso/{id:guid}")]
    public async Task<IActionResult> RemoveSso(Guid id, CancellationToken ct)
    {
        var r = await _sso.RemoveAsync(_me.UserId!.Value, id, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }
}
