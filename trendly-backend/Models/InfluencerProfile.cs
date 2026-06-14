namespace Trendly.Models;

public class InfluencerProfile
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public Guid? ProfilePictureFileId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Bio { get; set; }
    public Gender? Gender { get; set; }
    public Country? Country { get; set; }
    public Region? City { get; set; }
    public List<string> Languages { get; set; } = new();
    public InfluencerSource Source { get; set; } = InfluencerSource.Discovered;
    public DateOnly? DateOfBirth { get; set; }
    public DateTime? ClaimedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User? User { get; set; }
    public File? ProfilePictureFile { get; set; }
    public ICollection<SocialAccount> SocialAccounts { get; set; } = new List<SocialAccount>();
    public ICollection<InfluencerCategory> Categories { get; set; } = new List<InfluencerCategory>();
    public ICollection<Application> Applications { get; set; } = new List<Application>();
}
