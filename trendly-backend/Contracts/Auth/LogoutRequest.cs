using System.ComponentModel.DataAnnotations;

namespace Trendly.Contracts.Auth;

public record LogoutRequest
{
    [Required]
    public string RefreshToken { get; init; } = string.Empty;
}
