using Trendly.Contracts.Social;
using Trendly.Models;

namespace Trendly.Services.Social;

/// <summary>
/// Per-provider OAuth flow. Implementations encapsulate the provider's
/// authorization URL and code-for-token exchange so that adding a new social
/// network is a single class + DI registration.
/// </summary>
public interface ISocialOAuthProviderStrategy
{
    SocialProvider Provider { get; }

    /// <summary>
    /// Builds the provider's authorization URL the user should be redirected to.
    /// <paramref name="state"/> is an opaque token round-tripped to the callback;
    /// implementations must include it as the OAuth `state` param.
    /// </summary>
    string BuildAuthorizationUrl(string redirectUri, string state);

    /// <summary>
    /// Exchanges the auth code from the callback for the provider's tokens and a
    /// <see cref="ConnectSocialAccountRequest"/> ready for SocialAccountService to persist.
    /// </summary>
    Task<ConnectSocialAccountRequest?> ExchangeAsync(string code, string redirectUri, CancellationToken ct);
}
