using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Contracts.Chats;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("chats")]
[Authorize]
public class ChatsController : ControllerBase
{
    private readonly IChatService _svc;
    private readonly ICurrentUserAccessor _me;

    public ChatsController(IChatService svc, ICurrentUserAccessor me) { _svc = svc; _me = me; }

    [HttpGet]
    public async Task<IActionResult> Mine(CancellationToken ct)
        => Ok(await _svc.ListMineAsync(_me.UserId!.Value, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var r = await _svc.GetAsync(_me.UserId!.Value, id, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 404);
    }

    [HttpGet("{id:guid}/messages")]
    public async Task<IActionResult> Messages(Guid id, [FromQuery] int page = 1, [FromQuery] int pageSize = 30, CancellationToken ct = default)
        => Ok(await _svc.ListMessagesAsync(_me.UserId!.Value, id, page, pageSize, ct));

    [HttpPost("{id:guid}/messages")]
    public async Task<IActionResult> Send(Guid id, SendChatMessageRequest req, CancellationToken ct)
    {
        var r = await _svc.SendAsync(_me.UserId!.Value, id, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPost("{id:guid}/read")]
    public async Task<IActionResult> MarkRead(Guid id, CancellationToken ct)
    {
        var r = await _svc.MarkReadAsync(_me.UserId!.Value, id, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }
}
