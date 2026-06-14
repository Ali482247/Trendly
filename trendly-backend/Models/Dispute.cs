namespace Trendly.Models;

public class Dispute
{
    public Guid Id { get; set; }
    public Guid ApplicationId { get; set; }
    public Guid InitiatorUserId { get; set; }
    public Guid? RespondentUserId { get; set; }
    public Guid? ResolvedByUserId { get; set; }
    public DisputeReason Reason { get; set; }
    public string? Details { get; set; }
    public DisputeStatus Status { get; set; } = DisputeStatus.Open;
    public string? ResolutionNote { get; set; }
    public DateTime? ResolvedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Application Application { get; set; } = null!;
    public User InitiatorUser { get; set; } = null!;
    public User? RespondentUser { get; set; }
    public User? ResolvedByUser { get; set; }
    public Chat? Chat { get; set; }
}
