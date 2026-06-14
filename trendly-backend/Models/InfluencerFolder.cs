namespace Trendly.Models;

public class InfluencerFolder
{
    public Guid Id { get; set; }
    public Guid BrandProfileId { get; set; }
    public string Name { get; set; } = string.Empty;
    public Guid? CreatedByUserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public BrandProfile? BrandProfile { get; set; }
    public ICollection<InfluencerFolderItem> Items { get; set; } = new List<InfluencerFolderItem>();
}

public class InfluencerFolderItem
{
    public Guid Id { get; set; }
    public Guid FolderId { get; set; }
    public Guid InfluencerProfileId { get; set; }
    public string? Note { get; set; }
    public DateTime AddedAt { get; set; } = DateTime.UtcNow;

    public InfluencerFolder? Folder { get; set; }
    public InfluencerProfile? InfluencerProfile { get; set; }
}
