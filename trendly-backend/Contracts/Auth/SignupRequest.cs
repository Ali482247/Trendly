using System.ComponentModel.DataAnnotations;
using Trendly.Models;

namespace Trendly.Contracts.Auth;

public record SignupRequest
{
    [EmailAddress]
    public string? Email { get; init; }

    [Phone]
    public string? PhoneNumber { get; init; }

    [Required, MinLength(8), MaxLength(128)]
    public string Password { get; init; } = string.Empty;

    [Required]
    public SignupRole Role { get; init; }

    [Required, MaxLength(255)]
    public string FullName { get; init; } = string.Empty;

    [MaxLength(255)]
    public string? BrandName { get; init; }

    public BrandAccountType? AccountType { get; init; }

    public Locale? Locale { get; init; }
}
