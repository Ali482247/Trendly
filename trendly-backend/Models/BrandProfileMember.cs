namespace Trendly.Models;

public class BrandProfileMember
{
    public Guid Id { get; set; }
    public Guid BrandProfileId { get; set; }
    public Guid UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public BrandMemberRole Role { get; set; } = BrandMemberRole.Member;
    public Guid? InvitedByUserId { get; set; }
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LeftAt { get; set; }

    public BrandProfile BrandProfile { get; set; } = null!;
    public User User { get; set; } = null!;
    public User? InvitedByUser { get; set; }
}
