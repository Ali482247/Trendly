namespace Trendly.Models;

public class ChatMessage
{
    public Guid Id { get; set; }
    public Guid ChatId { get; set; }
    public Guid? SenderUserId { get; set; }
    public ChatMessageType Type { get; set; } = ChatMessageType.User;
    public string Body { get; set; } = string.Empty;
    public DateTime? EditedAt { get; set; }
    public DateTime? DeletedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Chat Chat { get; set; } = null!;
    public User? SenderUser { get; set; }
    public ICollection<ChatFile> Files { get; set; } = new List<ChatFile>();
}
