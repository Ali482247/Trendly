namespace Trendly.Models;

public class User
{
    public Guid Id { get; set; }
    public Guid RoleId { get; set; }
    public string? Email { get; set; }
    public string? PhoneNumber { get; set; }
    public string? PasswordHash { get; set; }
    public UserStatus Status { get; set; } = UserStatus.PendingVerification;
    public Locale Locale { get; set; } = Locale.Uz;
    public DateTime? EmailVerifiedAt { get; set; }
    public DateTime? PhoneVerifiedAt { get; set; }
    public DateTime? LastLoginAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Role Role { get; set; } = null!;
    public InfluencerProfile? InfluencerProfile { get; set; }
    public AdminProfile? AdminProfile { get; set; }
    public ICollection<BrandProfileMember> BrandMemberships { get; set; } = new List<BrandProfileMember>();
    public ICollection<UserSsoConnection> SsoConnections { get; set; } = new List<UserSsoConnection>();
}
