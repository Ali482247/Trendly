using System.ComponentModel.DataAnnotations;

namespace Trendly.Contracts.Auth;

public record LoginRequest
{
    [Required]
    public string Identifier { get; init; } = string.Empty;

    [Required]
    public string Password { get; init; } = string.Empty;
}
