using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Trendly.Data;

namespace Trendly.Realtime;

[Authorize]
public class ChatHub : Hub
{
    private readonly ApplicationDbContext _db;

    public ChatHub(ApplicationDbContext db) { _db = db; }

    public override async Task OnConnectedAsync()
    {
        var userId = CurrentUserId();
        if (userId is not null)
        {
            var chatIds = await _db.ChatMembers
                .Where(m => m.UserId == userId.Value && m.LeftAt == null)
                .Select(m => m.ChatId)
                .ToListAsync(Context.ConnectionAborted);

            foreach (var chatId in chatIds)
                await Groups.AddToGroupAsync(Context.ConnectionId, GroupName(chatId));
        }
        await base.OnConnectedAsync();
    }

    public async Task JoinChat(Guid chatId)
    {
        var userId = CurrentUserId();
        if (userId is null) return;
        var isMember = await _db.ChatMembers.AnyAsync(m => m.ChatId == chatId && m.UserId == userId.Value && m.LeftAt == null);
        if (!isMember) return;
        await Groups.AddToGroupAsync(Context.ConnectionId, GroupName(chatId));
    }

    public Task LeaveChat(Guid chatId) =>
        Groups.RemoveFromGroupAsync(Context.ConnectionId, GroupName(chatId));

    private Guid? CurrentUserId()
    {
        var raw = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(raw, out var id) ? id : null;
    }

    public static string GroupName(Guid chatId) => $"chat:{chatId}";
}
