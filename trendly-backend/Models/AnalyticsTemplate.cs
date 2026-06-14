namespace Trendly.Models;

public class AnalyticsTemplate
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid? CampaignId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Period { get; set; } = string.Empty;
    public string Metric { get; set; } = string.Empty;
    public string ValueFormat { get; set; } = string.Empty;
    public string Visualization { get; set; } = string.Empty;
    public string Size { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
    public Campaign? Campaign { get; set; }
}
