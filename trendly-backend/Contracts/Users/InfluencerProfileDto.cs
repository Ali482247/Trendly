using Trendly.Models;

namespace Trendly.Contracts.Users;

public record InfluencerProfileDto
{
    public Guid Id { get; init; }
    public string FullName { get; init; } = string.Empty;
    public string? ProfilePictureUrl { get; init; }
    public InfluencerSource Source { get; init; }
}
