namespace Trendly.Models;

public class VerificationCode
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public VerificationChannel Channel { get; set; }
    public VerificationPurpose Purpose { get; set; }
    public string Target { get; set; } = string.Empty;
    public string CodeHash { get; set; } = string.Empty;
    public int AttemptCount { get; set; }
    public DateTime ExpiresAt { get; set; }
    public DateTime? ConsumedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User? User { get; set; }
}
