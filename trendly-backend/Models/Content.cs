namespace Trendly.Models;

public class Content
{
    public Guid Id { get; set; }
    public Guid IterationId { get; set; }
    public Guid FileId { get; set; }
    public string? Caption { get; set; }
    public string? PublishedUrl { get; set; }
    public DateTime? PublishedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Iteration Iteration { get; set; } = null!;
    public File File { get; set; } = null!;
}
