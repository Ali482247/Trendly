using Microsoft.AspNetCore.SignalR;
using Trendly.Contracts.Chats;
using Trendly.Realtime;

namespace Trendly.Services;

public interface IChatRealtimeBroadcaster
{
    Task BroadcastMessageAsync(Guid chatId, ChatMessageDto message, CancellationToken ct = default);
    Task BroadcastReadAsync(Guid chatId, Guid userId, DateTime readAt, CancellationToken ct = default);
}

public class ChatRealtimeBroadcaster : IChatRealtimeBroadcaster
{
    private readonly IHubContext<ChatHub> _hub;

    public ChatRealtimeBroadcaster(IHubContext<ChatHub> hub) { _hub = hub; }

    public Task BroadcastMessageAsync(Guid chatId, ChatMessageDto message, CancellationToken ct = default) =>
        _hub.Clients.Group(ChatHub.GroupName(chatId)).SendAsync("MessageReceived", message, ct);

    public Task BroadcastReadAsync(Guid chatId, Guid userId, DateTime readAt, CancellationToken ct = default) =>
        _hub.Clients.Group(ChatHub.GroupName(chatId)).SendAsync("ChatRead", new { chatId, userId, readAt }, ct);
}
