using Trendly.Models;

namespace Trendly.Contracts.Influencers;

public record InfluencerSummaryDto
{
    public Guid Id { get; init; }
    public Guid? UserId { get; init; }
    public string FullName { get; init; } = string.Empty;
    public string? Bio { get; init; }
    public Gender? Gender { get; init; }
    public Country? Country { get; init; }
    public Region? City { get; init; }
    public List<string> Languages { get; init; } = new();
    public InfluencerSource Source { get; init; }
    public string? ProfilePictureUrl { get; init; }
    public List<Guid> CategoryIds { get; init; } = new();
    public DateOnly? DateOfBirth { get; init; }
    public List<SocialAccountSummaryDto> SocialAccounts { get; init; } = new();
}

public record SocialAccountSummaryDto
{
    public Guid Id { get; init; }
    public SocialProvider Provider { get; init; }
    public string Handle { get; init; } = string.Empty;
    public bool IsPrimary { get; init; }
    public long? FollowerCount { get; init; }
    public long? FollowingCount { get; init; }
    public long? PostCount { get; init; }
    /// <summary>Average likes across the most recently sampled posts (3 by default).</summary>
    public long? AverageLikes { get; init; }
    /// <summary>Average comments across the most recently sampled posts (3 by default).</summary>
    public long? AverageComments { get; init; }
    public decimal? EngagementRate { get; init; }
    public DateTime? LastSyncedAt { get; init; }
}

public record UpdateInfluencerProfileRequest
{
    public string? FullName { get; init; }
    public string? Bio { get; init; }
    public Gender? Gender { get; init; }
    public Country? Country { get; init; }
    public Region? City { get; init; }
    public List<string>? Languages { get; init; }
    public DateOnly? DateOfBirth { get; init; }
    public Guid? ProfilePictureFileId { get; init; }
    public List<Guid>? CategoryIds { get; init; }
}

public record InfluencerDemographicsDto
{
    public Guid InfluencerProfileId { get; init; }
    public List<DemographicBucketDto> AgeBuckets { get; init; } = new();
    public List<DemographicBucketDto> GenderBuckets { get; init; } = new();
    public List<DemographicBucketDto> TopCountries { get; init; } = new();
    public List<DemographicBucketDto> TopCities { get; init; } = new();
    public List<DemographicBucketDto> TopLanguages { get; init; } = new();
}

public record DemographicBucketDto
{
    public string Label { get; init; } = string.Empty;
    public decimal Percent { get; init; }
}

public record InfluencerDiscoveryQuery
{
    public string? Search { get; init; }
    public Country? Country { get; init; }
    public Region? Region { get; init; }
    public Gender? Gender { get; init; }
    public InfluencerSource? Source { get; init; }
    public List<Guid>? CategoryIds { get; init; }
    public long? MinFollowers { get; init; }
    public long? MaxFollowers { get; init; }
    /// <summary>Minimum age in years (computed from DateOfBirth). Profiles without DoB are excluded when this is set.</summary>
    public int? MinAge { get; init; }
    /// <summary>Maximum age in years (computed from DateOfBirth). Profiles without DoB are excluded when this is set.</summary>
    public int? MaxAge { get; init; }
    /// <summary>Minimum engagement rate (e.g. 0.05 for 5%) on any linked social account.</summary>
    public decimal? MinEngagementRate { get; init; }
    /// <summary>Maximum engagement rate on any linked social account.</summary>
    public decimal? MaxEngagementRate { get; init; }
    /// <summary>Restrict to profiles that have at least one connected account on the listed providers.</summary>
    public List<SocialProvider>? SocialNetworks { get; init; }
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 20;
}
