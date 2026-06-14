using System.Text.Json;

namespace Trendly.Models;

public class UserSsoConnection
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public SsoProvider Provider { get; set; }
    public string ExternalId { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? DisplayName { get; set; }
    public JsonDocument? Metadata { get; set; }
    public DateTime? LastUsedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
}
