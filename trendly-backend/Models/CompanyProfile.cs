namespace Trendly.Models;

public class CompanyProfile
{
    public Guid Id { get; set; }
    public Guid BrandProfileId { get; set; }
    public Guid? CategoryId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public SpecialCategory SpecialCategory { get; set; } = SpecialCategory.None;
    public string? WebsiteUrl { get; set; }
    public List<string> Products { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public BrandProfile BrandProfile { get; set; } = null!;
    public Category? Category { get; set; }
    public ICollection<Campaign> Campaigns { get; set; } = new List<Campaign>();
}
