using Trendly.Models;

namespace Trendly.Contracts.Disputes;

public record DisputeDto
{
    public Guid Id { get; init; }
    public Guid ApplicationId { get; init; }
    public Guid InitiatorUserId { get; init; }
    public Guid? RespondentUserId { get; init; }
    public Guid? ResolvedByUserId { get; init; }
    public DisputeReason Reason { get; init; }
    public string? Details { get; init; }
    public DisputeStatus Status { get; init; }
    public string? ResolutionNote { get; init; }
    public DateTime? ResolvedAt { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
    public Guid? ChatId { get; init; }
}

public record OpenDisputeRequest
{
    public Guid ApplicationId { get; init; }
    public DisputeReason Reason { get; init; }
    public string? Details { get; init; }
    /// <summary>
    /// Optional file IDs to attach to the dispute. Persisted as the initiator's
    /// first message in the dispute chat so they appear inline alongside follow-up messages.
    /// </summary>
    public List<Guid>? FileIds { get; init; }
}

public record ResolveDisputeRequest
{
    public DisputeStatus Outcome { get; init; }
    public string? ResolutionNote { get; init; }
}
