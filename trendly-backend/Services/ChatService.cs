using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Chats;
using Trendly.Contracts.Common;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record ChatOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IChatService
{
    Task<IReadOnlyList<ChatSummaryDto>> ListMineAsync(Guid userId, CancellationToken ct = default);
    Task<ChatOutcome<ChatSummaryDto>> GetAsync(Guid userId, Guid chatId, CancellationToken ct = default);
    Task<PageResponse<ChatMessageDto>> ListMessagesAsync(Guid userId, Guid chatId, int page, int pageSize, CancellationToken ct = default);
    Task<ChatOutcome<ChatMessageDto>> SendAsync(Guid userId, Guid chatId, SendChatMessageRequest req, CancellationToken ct = default);
    Task<ChatOutcome<object>> MarkReadAsync(Guid userId, Guid chatId, CancellationToken ct = default);
}

public class ChatService : IChatService
{
    private readonly ApplicationDbContext _db;
    private readonly IFileStorageService _files;
    private readonly IHttpContextAccessor _http;
    private readonly IChatRealtimeBroadcaster _broadcaster;

    public ChatService(ApplicationDbContext db, IFileStorageService files, IHttpContextAccessor http, IChatRealtimeBroadcaster broadcaster)
    {
        _db = db; _files = files; _http = http; _broadcaster = broadcaster;
    }

    public async Task<IReadOnlyList<ChatSummaryDto>> ListMineAsync(Guid userId, CancellationToken ct = default)
    {
        var chatIds = await _db.ChatMembers
            .Where(m => m.UserId == userId && m.LeftAt == null)
            .Select(m => m.ChatId)
            .ToListAsync(ct);

        var summaries = new List<ChatSummaryDto>();
        foreach (var id in chatIds)
        {
            var dto = await BuildSummary(id, userId, ct);
            if (dto is not null) summaries.Add(dto);
        }
        return summaries.OrderByDescending(x => x.LastMessageAt ?? x.UpdatedAt).ToList();
    }

    public async Task<ChatOutcome<ChatSummaryDto>> GetAsync(Guid userId, Guid chatId, CancellationToken ct = default)
    {
        if (!await IsMember(userId, chatId, ct)) return new(false, "chat.forbidden", null);
        var dto = await BuildSummary(chatId, userId, ct);
        return dto is null ? new(false, "chat.not_found", null) : new(true, null, dto);
    }

    public async Task<PageResponse<ChatMessageDto>> ListMessagesAsync(Guid userId, Guid chatId, int page, int pageSize, CancellationToken ct = default)
    {
        if (!await IsMember(userId, chatId, ct)) return new() { Page = page, PageSize = pageSize };

        var q = _db.ChatMessages.Where(m => m.ChatId == chatId);
        var total = await q.LongCountAsync(ct);
        var rows = await q
            .OrderByDescending(m => m.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Include(m => m.SenderUser)
            .Include(m => m.Files).ThenInclude(f => f.File)
            .ToListAsync(ct);

        return new PageResponse<ChatMessageDto>
        {
            Page = page,
            PageSize = pageSize,
            Total = total,
            Items = rows.Select(MapMessage).Reverse().ToList(),
        };
    }

    public async Task<ChatOutcome<ChatMessageDto>> SendAsync(Guid userId, Guid chatId, SendChatMessageRequest req, CancellationToken ct = default)
    {
        if (!await IsMember(userId, chatId, ct)) return new(false, "chat.forbidden", null);
        if (string.IsNullOrWhiteSpace(req.Body) && (req.FileIds is null || req.FileIds.Count == 0))
            return new(false, "chat.empty", null);

        var message = new ChatMessage
        {
            Id = Guid.NewGuid(),
            ChatId = chatId,
            SenderUserId = userId,
            Type = ChatMessageType.User,
            Body = req.Body.Trim(),
        };
        _db.ChatMessages.Add(message);

        if (req.FileIds is not null)
        {
            foreach (var fid in req.FileIds.Distinct())
                _db.ChatFiles.Add(new ChatFile { Id = Guid.NewGuid(), ChatMessageId = message.Id, FileId = fid });
        }

        var chat = await _db.Chats.FirstAsync(c => c.Id == chatId, ct);
        chat.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);

        var reloaded = await _db.ChatMessages
            .Include(m => m.SenderUser)
            .Include(m => m.Files).ThenInclude(f => f.File)
            .FirstAsync(m => m.Id == message.Id, ct);
        var dto = MapMessage(reloaded);
        await _broadcaster.BroadcastMessageAsync(chatId, dto, ct);
        return new(true, null, dto);
    }

    public async Task<ChatOutcome<object>> MarkReadAsync(Guid userId, Guid chatId, CancellationToken ct = default)
    {
        var member = await _db.ChatMembers.FirstOrDefaultAsync(m => m.ChatId == chatId && m.UserId == userId && m.LeftAt == null, ct);
        if (member is null) return new(false, "chat.forbidden", null);
        member.LastReadAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        await _broadcaster.BroadcastReadAsync(chatId, userId, member.LastReadAt.Value, ct);
        return new(true, null, new object());
    }

    private Task<bool> IsMember(Guid userId, Guid chatId, CancellationToken ct) =>
        _db.ChatMembers.AnyAsync(m => m.ChatId == chatId && m.UserId == userId && m.LeftAt == null, ct);

    private async Task<ChatSummaryDto?> BuildSummary(Guid chatId, Guid userId, CancellationToken ct)
    {
        var chat = await _db.Chats.FirstOrDefaultAsync(c => c.Id == chatId, ct);
        if (chat is null) return null;

        var last = await _db.ChatMessages
            .Where(m => m.ChatId == chatId && m.DeletedAt == null)
            .OrderByDescending(m => m.CreatedAt)
            .FirstOrDefaultAsync(ct);

        var member = await _db.ChatMembers.FirstOrDefaultAsync(m => m.ChatId == chatId && m.UserId == userId, ct);
        var unread = member?.LastReadAt is null
            ? await _db.ChatMessages.CountAsync(m => m.ChatId == chatId && m.SenderUserId != userId && m.DeletedAt == null, ct)
            : await _db.ChatMessages.CountAsync(m => m.ChatId == chatId && m.SenderUserId != userId && m.CreatedAt > member.LastReadAt && m.DeletedAt == null, ct);

        var members = await _db.ChatMembers
            .Where(m => m.ChatId == chatId)
            .Include(m => m.User).ThenInclude(u => u!.InfluencerProfile).ThenInclude(ip => ip!.ProfilePictureFile)
            .Include(m => m.User).ThenInclude(u => u!.BrandMemberships).ThenInclude(bm => bm.BrandProfile).ThenInclude(b => b.ProfilePictureFile)
            .ToListAsync(ct);

        return new ChatSummaryDto
        {
            Id = chat.Id,
            Type = chat.Type,
            ApplicationId = chat.ApplicationId,
            DisputeId = chat.DisputeId,
            LastMessagePreview = last?.Body,
            LastMessageAt = last?.CreatedAt,
            UnreadCount = unread,
            Members = members.Select(m => new ChatMemberSummaryDto
            {
                UserId = m.UserId,
                Role = m.Role,
                DisplayName = m.User?.InfluencerProfile?.FullName
                    ?? m.User?.BrandMemberships.FirstOrDefault()?.BrandProfile?.BrandName
                    ?? m.User?.Email ?? "User",
                AvatarUrl = BuildAvatarUrl(m.User),
                LastReadAt = m.LastReadAt,
            }).ToList(),
            CreatedAt = chat.CreatedAt,
            UpdatedAt = chat.UpdatedAt,
        };
    }

    private ChatMessageDto MapMessage(ChatMessage m) => new()
    {
        Id = m.Id,
        ChatId = m.ChatId,
        SenderUserId = m.SenderUserId,
        SenderName = m.SenderUser?.InfluencerProfile?.FullName
            ?? m.SenderUser?.BrandMemberships.FirstOrDefault()?.BrandProfile?.BrandName
            ?? m.SenderUser?.Email,
        Type = m.Type,
        Body = m.Body,
        Files = m.Files.Select(cf => new ChatFileDto
        {
            Id = cf.Id,
            FileId = cf.FileId,
            Url = cf.File is null ? $"/api/v1/files/{cf.FileId}" : BuildFileUrl(cf.File),
            OriginalName = cf.File?.OriginalName ?? string.Empty,
            MimeType = cf.File?.MimeType ?? string.Empty,
            SizeBytes = cf.File?.SizeBytes ?? 0,
        }).ToList(),
        EditedAt = m.EditedAt,
        DeletedAt = m.DeletedAt,
        CreatedAt = m.CreatedAt,
    };

    private string? BuildAvatarUrl(User? user)
    {
        if (user is null) return null;
        var file = user.InfluencerProfile?.ProfilePictureFile ?? user.BrandMemberships.FirstOrDefault()?.BrandProfile?.ProfilePictureFile;
        return file is null ? null : BuildFileUrl(file);
    }

    private string BuildFileUrl(Models.File f)
    {
        var request = _http.HttpContext?.Request;
        return request is null ? $"/api/v1/files/{f.Id}" : _files.BuildPublicUrl(request, f);
    }
}
