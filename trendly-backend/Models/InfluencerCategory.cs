namespace Trendly.Models;

public class InfluencerCategory
{
    public Guid InfluencerProfileId { get; set; }
    public Guid CategoryId { get; set; }

    public InfluencerProfile InfluencerProfile { get; set; } = null!;
    public Category Category { get; set; } = null!;
}
