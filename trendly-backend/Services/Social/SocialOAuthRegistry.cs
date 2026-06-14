using Trendly.Models;

namespace Trendly.Services.Social;

/// <summary>
/// Lookup wrapper over registered <see cref="ISocialOAuthProviderStrategy"/> instances.
/// Adding a new provider is just <c>services.AddScoped&lt;ISocialOAuthProviderStrategy, NewProviderStrategy&gt;()</c>.
/// </summary>
public interface ISocialOAuthRegistry
{
    ISocialOAuthProviderStrategy? Resolve(SocialProvider provider);
    bool TryParseProvider(string raw, out SocialProvider provider);
}

public class SocialOAuthRegistry : ISocialOAuthRegistry
{
    private readonly Dictionary<SocialProvider, ISocialOAuthProviderStrategy> _byProvider;

    public SocialOAuthRegistry(IEnumerable<ISocialOAuthProviderStrategy> strategies)
    {
        _byProvider = strategies.ToDictionary(s => s.Provider);
    }

    public ISocialOAuthProviderStrategy? Resolve(SocialProvider provider) =>
        _byProvider.TryGetValue(provider, out var s) ? s : null;

    public bool TryParseProvider(string raw, out SocialProvider provider) =>
        Enum.TryParse(raw, ignoreCase: true, out provider);
}
