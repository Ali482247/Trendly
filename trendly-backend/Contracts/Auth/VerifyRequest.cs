using System.ComponentModel.DataAnnotations;

namespace Trendly.Contracts.Auth;

public record VerifyRequest
{
    [Required]
    public string Target { get; init; } = string.Empty;

    [Required, StringLength(6, MinimumLength = 6)]
    public string Code { get; init; } = string.Empty;
}
