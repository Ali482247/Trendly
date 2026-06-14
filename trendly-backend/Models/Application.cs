namespace Trendly.Models;

public class Application
{
    public Guid Id { get; set; }
    public Guid CampaignId { get; set; }
    public Guid InfluencerProfileId { get; set; }
    public ApplicationDirection Direction { get; set; }
    public ApplicationStatus Status { get; set; } = ApplicationStatus.Pending;
    public int MaxIterations { get; set; }
    public string? Message { get; set; }
    public DateTime? RespondedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Campaign Campaign { get; set; } = null!;
    public InfluencerProfile InfluencerProfile { get; set; } = null!;
    public ICollection<Iteration> Iterations { get; set; } = new List<Iteration>();
    public ICollection<Dispute> Disputes { get; set; } = new List<Dispute>();
    public Chat? Chat { get; set; }
}
