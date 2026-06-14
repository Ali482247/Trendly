namespace Trendly.Models;

public class BrandProfile
{
    public Guid Id { get; set; }
    public Guid? ProfilePictureFileId { get; set; }
    public string BrandName { get; set; } = string.Empty;
    public BrandAccountType AccountType { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public File? ProfilePictureFile { get; set; }
    public ICollection<BrandProfileMember> Members { get; set; } = new List<BrandProfileMember>();
    public ICollection<BrandInvitation> Invitations { get; set; } = new List<BrandInvitation>();
    public ICollection<CompanyProfile> CompanyProfiles { get; set; } = new List<CompanyProfile>();
    public ICollection<Campaign> Campaigns { get; set; } = new List<Campaign>();
}
