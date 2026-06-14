using Trendly.Models;

namespace Trendly.Contracts.Social;

public record ConnectSocialAccountRequest
{
    public SocialProvider Provider { get; init; }
    public string ExternalId { get; init; } = string.Empty;
    public string Handle { get; init; } = string.Empty;
    public string? AccessToken { get; init; }
    public string? RefreshToken { get; init; }
    public DateTime? TokenExpiresAt { get; init; }
    public string? Scopes { get; init; }
    public bool IsPrimary { get; init; }
}

public record SocialAccountDto
{
    public Guid Id { get; init; }
    public Guid InfluencerProfileId { get; init; }
    public SocialProvider Provider { get; init; }
    public string ExternalId { get; init; } = string.Empty;
    public string Handle { get; init; } = string.Empty;
    public bool IsPrimary { get; init; }
    public DateTime? LastSyncedAt { get; init; }
}

public record UpsertSsoConnectionRequest
{
    public SsoProvider Provider { get; init; }
    public string ExternalId { get; init; } = string.Empty;
    public string? Email { get; init; }
    public string? DisplayName { get; init; }
}

public record SsoConnectionDto
{
    public Guid Id { get; init; }
    public SsoProvider Provider { get; init; }
    public string ExternalId { get; init; } = string.Empty;
    public string? Email { get; init; }
    public string? DisplayName { get; init; }
    public DateTime? LastUsedAt { get; init; }
    public DateTime CreatedAt { get; init; }
}
