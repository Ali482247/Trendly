namespace Trendly.Models;

public class BrandInvitation
{
    public Guid Id { get; set; }
    public Guid BrandProfileId { get; set; }
    public Guid InvitedByUserId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string TokenHash { get; set; } = string.Empty;
    public BrandMemberRole Role { get; set; } = BrandMemberRole.Member;
    public InvitationStatus Status { get; set; } = InvitationStatus.Pending;
    public DateTime ExpiresAt { get; set; }
    public DateTime? RespondedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public BrandProfile BrandProfile { get; set; } = null!;
    public User InvitedByUser { get; set; } = null!;
}
