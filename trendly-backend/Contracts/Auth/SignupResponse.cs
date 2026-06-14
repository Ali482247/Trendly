using Trendly.Models;

namespace Trendly.Contracts.Auth;

public record SignupResponse
{
    public Guid UserId { get; init; }
    public string VerificationTarget { get; init; } = string.Empty;
    public VerificationChannel Channel { get; init; }
}
