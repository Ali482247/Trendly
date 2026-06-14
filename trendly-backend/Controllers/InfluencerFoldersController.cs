using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Authorization;
using Trendly.Contracts.Influencers;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("influencer-folders")]
[Authorize(Policy = AuthPolicies.RequireBrand)]
public class InfluencerFoldersController : ControllerBase
{
    private readonly IInfluencerFolderService _svc;
    private readonly ICurrentUserAccessor _me;

    public InfluencerFoldersController(IInfluencerFolderService svc, ICurrentUserAccessor me)
    {
        _svc = svc;
        _me = me;
    }

    [HttpGet]
    public async Task<IActionResult> List([FromQuery] Guid brandId, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.ListAsync(uid.Value, brandId, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 403);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromQuery] Guid brandId, CreateInfluencerFolderRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.CreateAsync(uid.Value, brandId, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPatch("{folderId:guid}")]
    public async Task<IActionResult> Rename(Guid folderId, RenameInfluencerFolderRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.RenameAsync(uid.Value, folderId, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpDelete("{folderId:guid}")]
    public async Task<IActionResult> Delete(Guid folderId, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.DeleteAsync(uid.Value, folderId, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }

    /// <summary>
    /// List items across the brand's folders. <c>folderId</c> filters to a single
    /// folder; omit it to get every influencer the brand has saved (deduped via
    /// the unique (folder, influencer) constraint).
    /// </summary>
    [HttpGet("items")]
    public async Task<IActionResult> ListItems([FromQuery] Guid brandId, [FromQuery] Guid? folderId, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.ListItemsAsync(uid.Value, brandId, folderId, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 403);
    }

    [HttpPost("{folderId:guid}/items")]
    public async Task<IActionResult> AddItem(Guid folderId, AddFolderItemRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.AddItemAsync(uid.Value, folderId, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpDelete("{folderId:guid}/items/{influencerProfileId:guid}")]
    public async Task<IActionResult> RemoveItem(Guid folderId, Guid influencerProfileId, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.RemoveItemAsync(uid.Value, folderId, influencerProfileId, ct);
        return r.Success ? NoContent() : Problem(r.ErrorCode, statusCode: 400);
    }

    [HttpPut("{folderId:guid}/items")]
    public async Task<IActionResult> SetItems(Guid folderId, SetFolderItemsRequest req, CancellationToken ct)
    {
        var uid = _me.UserId;
        if (uid is null) return Unauthorized();
        var r = await _svc.SetItemsAsync(uid.Value, folderId, req, ct);
        return r.Success ? Ok(r.Value) : Problem(r.ErrorCode, statusCode: 400);
    }
}
