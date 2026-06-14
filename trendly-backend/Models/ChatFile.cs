namespace Trendly.Models;

public class ChatFile
{
    public Guid Id { get; set; }
    public Guid ChatMessageId { get; set; }
    public Guid FileId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ChatMessage ChatMessage { get; set; } = null!;
    public File File { get; set; } = null!;
}
