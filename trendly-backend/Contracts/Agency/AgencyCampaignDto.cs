namespace Trendly.Contracts.Agency;

public record ActiveCampaignRowDto
{
    public Guid ApplicationId { get; init; }
    public Guid CampaignId { get; init; }
    public string CampaignName { get; init; } = "";
    public string? BrandName { get; init; }
    public Guid InfluencerProfileId { get; init; }
    public string InfluencerName { get; init; } = "";
    public string? InfluencerUsername { get; init; }
    public string? InfluencerAvatarUrl { get; init; }
    public string ApplicationStatus { get; init; } = "";
    public string? SubmissionDate { get; init; }
    public string? DeadlineDate { get; init; }
    public long Reach { get; init; }
    public decimal Engagement { get; init; }
    public string? Niche { get; init; }
}

public record AgencyContentItemDto
{
    public Guid IterationId { get; init; }
    public Guid ApplicationId { get; init; }
    public Guid CampaignId { get; init; }
    public string InfluencerUsername { get; init; } = "";
    public string InfluencerName { get; init; } = "";
    public string? InfluencerAvatarUrl { get; init; }
    public string CampaignName { get; init; } = "";
    public string? PostingDate { get; init; }
    public string ContentType { get; init; } = "Instagram Post";
    public string? PreviewUrl { get; init; }
    public string Status { get; init; } = "Submitted";
    public int Round { get; init; }
}

public record AgencyContentStatsDto
{
    public int Total { get; init; }
    public int Pending { get; init; }
    public int Approved { get; init; }
    public int NeedsRevision { get; init; }
    public List<AgencyContentItemDto> Items { get; init; } = [];
}
