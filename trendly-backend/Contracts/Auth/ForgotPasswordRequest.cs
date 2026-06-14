using System.ComponentModel.DataAnnotations;

namespace Trendly.Contracts.Auth;

public record ForgotPasswordRequest
{
    [Required]
    public string Target { get; init; } = string.Empty;
}
