namespace Trendly.Models;

public class AuthToken
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public AuthTokenType Type { get; set; }
    public string KeyHash { get; set; } = string.Empty;
    public string? UserAgent { get; set; }
    public string? IpAddress { get; set; }
    public DateTime ExpiresAt { get; set; }
    public DateTime? RevokedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
}
