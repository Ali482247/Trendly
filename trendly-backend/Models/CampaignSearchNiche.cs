namespace Trendly.Models;

public class CampaignSearchNiche
{
    public Guid CampaignId { get; set; }
    public Guid CategoryId { get; set; }

    public Campaign Campaign { get; set; } = null!;
    public Category Category { get; set; } = null!;
}
