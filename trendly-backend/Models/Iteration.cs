namespace Trendly.Models;

public class Iteration
{
    public Guid Id { get; set; }
    public Guid ApplicationId { get; set; }
    public int Round { get; set; }
    public IterationStatus Status { get; set; } = IterationStatus.Draft;
    public string? SubmissionNote { get; set; }
    public string? FeedbackNote { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public DateTime? RespondedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Application Application { get; set; } = null!;
    public ICollection<Content> Contents { get; set; } = new List<Content>();
}
