namespace Trendly.Models;

public class Chat
{
    public Guid Id { get; set; }
    public Guid? ApplicationId { get; set; }
    public Guid? DisputeId { get; set; }
    public ChatType Type { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Application? Application { get; set; }
    public Dispute? Dispute { get; set; }
    public ICollection<ChatMember> Members { get; set; } = new List<ChatMember>();
    public ICollection<ChatMessage> Messages { get; set; } = new List<ChatMessage>();
}
