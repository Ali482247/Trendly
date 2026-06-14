using System.ComponentModel.DataAnnotations;
using Trendly.Models;

namespace Trendly.Contracts.Auth;

public record ResendCodeRequest
{
    [Required]
    public string Target { get; init; } = string.Empty;

    [Required]
    public VerificationPurpose Purpose { get; init; }
}
