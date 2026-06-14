namespace Trendly.Models;

public class SocialAccount
{
    public Guid Id { get; set; }
    public Guid InfluencerProfileId { get; set; }
    public SocialProvider Provider { get; set; }
    public string ExternalId { get; set; } = string.Empty;
    public string Handle { get; set; } = string.Empty;
    public bool IsPrimary { get; set; }
    public DateTime? LastSyncedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public InfluencerProfile InfluencerProfile { get; set; } = null!;
    public SocialAccountToken? Token { get; set; }
    public SocialAccountStats? Stats { get; set; }
    public SocialAccountDemographics? Demographics { get; set; }
}
