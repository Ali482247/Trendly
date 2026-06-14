using Trendly.Contracts.Users;

namespace Trendly.Contracts.Auth;

public record AuthResponse
{
    public string AccessToken { get; init; } = string.Empty;
    public string RefreshToken { get; init; } = string.Empty;
    public DateTime AccessExpiresAt { get; init; }
    public DateTime RefreshExpiresAt { get; init; }
    public UserDto User { get; init; } = new();
}
