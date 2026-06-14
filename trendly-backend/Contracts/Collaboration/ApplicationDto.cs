using Trendly.Models;

namespace Trendly.Contracts.Collaboration;

public record ApplicationDto
{
    public Guid Id { get; init; }
    public Guid CampaignId { get; init; }
    public string? CampaignName { get; init; }
    public Guid InfluencerProfileId { get; init; }
    public string? InfluencerFullName { get; init; }
    /// <summary>Primary social handle (e.g. Instagram username), if any.</summary>
    public string? InfluencerHandle { get; init; }
    /// <summary>Provider of the primary social account (Instagram, TikTok, ...), if any.</summary>
    public SocialProvider? InfluencerPlatform { get; init; }
    /// <summary>Resolved profile picture URL, if any.</summary>
    public string? InfluencerAvatarUrl { get; init; }
    public long? InfluencerFollowerCount { get; init; }
    /// <summary>Decimal fraction (e.g. 0.019807 → 1.98%). Multiply by 100 when displaying.</summary>
    public decimal? InfluencerEngagementRate { get; init; }
    public InfluencerSource InfluencerSource { get; init; }
    public ApplicationDirection Direction { get; init; }
    public ApplicationStatus Status { get; init; }
    public int MaxIterations { get; init; }
    public string? Message { get; init; }
    public DateTime? RespondedAt { get; init; }
    public DateTime? CompletedAt { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
}

public record ApplyToCampaignRequest
{
    public Guid CampaignId { get; init; }
    public string? Message { get; init; }
}

public record InviteInfluencerRequest
{
    public Guid CampaignId { get; init; }
    public Guid InfluencerProfileId { get; init; }
    public string? Message { get; init; }
}

public record ApplyBehalfRequest
{
    public Guid CampaignId { get; init; }
    public Guid InfluencerProfileId { get; init; }
    public string? Message { get; init; }
}
