using Trendly.Models;

namespace Trendly.Contracts.Chats;

public record ChatSummaryDto
{
    public Guid Id { get; init; }
    public ChatType Type { get; init; }
    public Guid? ApplicationId { get; init; }
    public Guid? DisputeId { get; init; }
    public string? LastMessagePreview { get; init; }
    public DateTime? LastMessageAt { get; init; }
    public int UnreadCount { get; init; }
    public List<ChatMemberSummaryDto> Members { get; init; } = new();
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
}

public record ChatMemberSummaryDto
{
    public Guid UserId { get; init; }
    public ChatMemberRole Role { get; init; }
    public string? DisplayName { get; init; }
    public string? AvatarUrl { get; init; }
    public DateTime? LastReadAt { get; init; }
}

public record ChatMessageDto
{
    public Guid Id { get; init; }
    public Guid ChatId { get; init; }
    public Guid? SenderUserId { get; init; }
    public string? SenderName { get; init; }
    public ChatMessageType Type { get; init; }
    public string Body { get; init; } = string.Empty;
    public List<ChatFileDto> Files { get; init; } = new();
    public DateTime? EditedAt { get; init; }
    public DateTime? DeletedAt { get; init; }
    public DateTime CreatedAt { get; init; }
}

public record ChatFileDto
{
    public Guid Id { get; init; }
    public Guid FileId { get; init; }
    public string Url { get; init; } = string.Empty;
    public string OriginalName { get; init; } = string.Empty;
    public string MimeType { get; init; } = string.Empty;
    public long SizeBytes { get; init; }
}

public record SendChatMessageRequest
{
    public string Body { get; init; } = string.Empty;
    public List<Guid>? FileIds { get; init; }
}
