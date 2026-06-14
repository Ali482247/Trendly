using System.ComponentModel.DataAnnotations;

namespace Trendly.Contracts.Auth;

public record ResetPasswordRequest
{
    [Required]
    public string Target { get; init; } = string.Empty;

    [Required, StringLength(6, MinimumLength = 6)]
    public string Code { get; init; } = string.Empty;

    [Required, MinLength(8), MaxLength(128)]
    public string NewPassword { get; init; } = string.Empty;
}
