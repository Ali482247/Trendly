using System.ComponentModel.DataAnnotations;

namespace Trendly.Contracts.Auth;

public record RefreshRequest
{
    [Required]
    public string RefreshToken { get; init; } = string.Empty;
}
