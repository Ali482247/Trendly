using Trendly.Models;

namespace Trendly.Contracts.Collaboration;

public record IterationDto
{
    public Guid Id { get; init; }
    public Guid ApplicationId { get; init; }
    public int Round { get; init; }
    public IterationStatus Status { get; init; }
    public string? SubmissionNote { get; init; }
    public string? FeedbackNote { get; init; }
    public DateTime? SubmittedAt { get; init; }
    public DateTime? RespondedAt { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
    public List<ContentDto> Contents { get; init; } = new();
}

public record SubmitIterationRequest
{
    public string? SubmissionNote { get; init; }
    public List<Guid>? FileIds { get; init; }
}

public record ReviewIterationRequest
{
    public string? FeedbackNote { get; init; }
}

public record ContentDto
{
    public Guid Id { get; init; }
    public Guid IterationId { get; init; }
    public Guid FileId { get; init; }
    public string? FileUrl { get; init; }
    /// <summary>Original uploaded filename, useful for display + extension-based icons.</summary>
    public string? FileName { get; init; }
    /// <summary>e.g. image/jpeg, video/mp4. The frontend uses the prefix to decide rendering.</summary>
    public string? MimeType { get; init; }
    public FileType? FileType { get; init; }
    public string? Caption { get; init; }
    public string? PublishedUrl { get; init; }
    public DateTime? PublishedAt { get; init; }
    public DateTime CreatedAt { get; init; }
}

public record UpsertContentRequest
{
    public Guid FileId { get; init; }
    public string? Caption { get; init; }
    public string? PublishedUrl { get; init; }
}
