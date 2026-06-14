namespace Trendly.Models;

public class SocialAccountToken
{
    public Guid Id { get; set; }
    public Guid SocialAccountId { get; set; }
    public string AccessToken { get; set; } = string.Empty;
    public string? RefreshToken { get; set; }
    public string? Scopes { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public SocialAccount SocialAccount { get; set; } = null!;
}
