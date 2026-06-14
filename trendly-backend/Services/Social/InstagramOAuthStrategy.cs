using System.Text.Json;
using System.Web;
using Trendly.Contracts.Social;
using Trendly.Models;

namespace Trendly.Services.Social;

/// <summary>
/// Facebook Login → Instagram Business OAuth. Exchanges short-lived token for
/// a long-lived one and resolves the connected Instagram account handle/id.
/// Configuration:
///   Instagram:AppId
///   Instagram:AppSecret
///   Instagram:ApiVersion (default v25.0)
/// </summary>
public class InstagramOAuthStrategy : ISocialOAuthProviderStrategy
{
    private readonly IHttpClientFactory _http;
    private readonly IConfiguration _config;

    public InstagramOAuthStrategy(IHttpClientFactory http, IConfiguration config)
    {
        _http = http; _config = config;
    }

    public SocialProvider Provider => SocialProvider.Instagram;

    public string BuildAuthorizationUrl(string redirectUri, string state)
    {
        var appId = _config["Instagram:AppId"] ?? throw new InvalidOperationException("Instagram:AppId missing");
        var apiVersion = _config["Instagram:ApiVersion"] ?? "v25.0";
        var scopes = new[]
        {
            "pages_show_list",
            "instagram_basic",
            "instagram_manage_insights",
            "pages_read_engagement",
            "public_profile",
        };
        var encodedRedirect = HttpUtility.UrlEncode(redirectUri);
        var scopeString = string.Join(",", scopes);
        var encodedState = HttpUtility.UrlEncode(state);
        return $"https://www.facebook.com/{apiVersion}/dialog/oauth?client_id={appId}&redirect_uri={encodedRedirect}&scope={scopeString}&state={encodedState}&response_type=code";
    }

    public async Task<ConnectSocialAccountRequest?> ExchangeAsync(string code, string redirectUri, CancellationToken ct)
    {
        var appId = _config["Instagram:AppId"];
        var appSecret = _config["Instagram:AppSecret"];
        var apiVersion = _config["Instagram:ApiVersion"] ?? "v25.0";
        if (string.IsNullOrEmpty(appId) || string.IsNullOrEmpty(appSecret)) return null;

        var client = _http.CreateClient();

        var tokenUrl = $"https://graph.facebook.com/{apiVersion}/oauth/access_token" +
                       $"?client_id={appId}&redirect_uri={HttpUtility.UrlEncode(redirectUri)}&client_secret={appSecret}&code={code}";

        using var tokenResponse = await client.GetAsync(tokenUrl, ct);
        if (!tokenResponse.IsSuccessStatusCode) return null;
        await using var tokenStream = await tokenResponse.Content.ReadAsStreamAsync(ct);
        using var tokenDoc = await JsonDocument.ParseAsync(tokenStream, cancellationToken: ct);
        if (!tokenDoc.RootElement.TryGetProperty("access_token", out var shortTokenEl)) return null;
        var shortToken = shortTokenEl.GetString();
        if (string.IsNullOrEmpty(shortToken)) return null;

        // Exchange short-lived for long-lived (60-day) token.
        var longUrl = $"https://graph.facebook.com/{apiVersion}/oauth/access_token" +
                      $"?grant_type=fb_exchange_token&client_id={appId}&client_secret={appSecret}&fb_exchange_token={shortToken}";
        using var longResponse = await client.GetAsync(longUrl, ct);
        await using var longStream = await longResponse.Content.ReadAsStreamAsync(ct);
        using var longDoc = await JsonDocument.ParseAsync(longStream, cancellationToken: ct);
        var longToken = longDoc.RootElement.TryGetProperty("access_token", out var longTokenEl) ? longTokenEl.GetString() : shortToken;
        var expiresIn = longDoc.RootElement.TryGetProperty("expires_in", out var expEl) && expEl.ValueKind == JsonValueKind.Number
            ? (int?)expEl.GetInt32() : null;

        // Resolve the user's connected Instagram Business account.
        var pagesUrl = $"https://graph.facebook.com/{apiVersion}/me/accounts?fields=instagram_business_account{{id,username}}&access_token={longToken}";
        using var pagesResponse = await client.GetAsync(pagesUrl, ct);
        await using var pagesStream = await pagesResponse.Content.ReadAsStreamAsync(ct);
        using var pagesDoc = await JsonDocument.ParseAsync(pagesStream, cancellationToken: ct);

        string? igId = null;
        string? igHandle = null;
        if (pagesDoc.RootElement.TryGetProperty("data", out var dataEl))
        {
            foreach (var page in dataEl.EnumerateArray())
            {
                if (!page.TryGetProperty("instagram_business_account", out var igEl)) continue;
                if (igEl.ValueKind != JsonValueKind.Object) continue;
                igId = igEl.TryGetProperty("id", out var idEl) ? idEl.GetString() : null;
                igHandle = igEl.TryGetProperty("username", out var usernameEl) ? usernameEl.GetString() : null;
                if (!string.IsNullOrEmpty(igId)) break;
            }
        }

        if (string.IsNullOrEmpty(igId)) return null;

        return new ConnectSocialAccountRequest
        {
            Provider = SocialProvider.Instagram,
            ExternalId = igId,
            Handle = igHandle ?? igId,
            AccessToken = longToken,
            TokenExpiresAt = expiresIn is int s ? DateTime.UtcNow.AddSeconds(s) : null,
            Scopes = "pages_show_list,instagram_basic,instagram_manage_insights,pages_read_engagement,public_profile",
            IsPrimary = false,
        };
    }
}
