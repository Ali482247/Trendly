namespace Trendly.Models;

public class SocialAccountStats
{
    public Guid Id { get; set; }
    public Guid SocialAccountId { get; set; }
    public long FollowerCount { get; set; }
    public long FollowingCount { get; set; }
    public long PostCount { get; set; }
    public long? AverageLikes { get; set; }
    public long? AverageComments { get; set; }
    public long? AverageViews { get; set; }
    public decimal? EngagementRate { get; set; }
    public DateTime? LastSyncedAt { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public SocialAccount SocialAccount { get; set; } = null!;
}
