namespace Trendly.Models;

public class CampaignMaterial
{
    public Guid Id { get; set; }
    public Guid CampaignId { get; set; }
    public Guid FileId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Campaign Campaign { get; set; } = null!;
    public File File { get; set; } = null!;
}
