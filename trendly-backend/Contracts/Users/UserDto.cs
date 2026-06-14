using Trendly.Models;

namespace Trendly.Contracts.Users;

public record UserDto
{
    public Guid Id { get; init; }
    public string? Email { get; init; }
    public string? PhoneNumber { get; init; }
    public string Role { get; init; } = string.Empty;
    public UserStatus Status { get; init; }
    public Locale Locale { get; init; }

    public InfluencerProfileDto? InfluencerProfile { get; init; }
    public AdminProfileDto? AdminProfile { get; init; }
    public List<BrandMembershipDto> BrandMemberships { get; init; } = new();
}
