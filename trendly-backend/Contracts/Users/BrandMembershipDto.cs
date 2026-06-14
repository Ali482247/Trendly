using Trendly.Models;

namespace Trendly.Contracts.Users;

public record BrandMembershipDto
{
    public Guid BrandProfileId { get; init; }
    public string BrandName { get; init; } = string.Empty;
    public BrandAccountType AccountType { get; init; }
    public BrandMemberRole Role { get; init; }
    public string? ProfilePictureUrl { get; init; }
}
