using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Trendly.Contracts.Files;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("files")]
public class FileController : ControllerBase
{
    private readonly IFileStorageService _storage;

    public FileController(IFileStorageService storage) { _storage = storage; }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<FileUploadedDto>> Upload(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0) return BadRequest("file.empty");
        var uid = Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : (Guid?)null;
        var stored = await _storage.StoreAsync(file, uid, ct);
        return Ok(new FileUploadedDto(
            stored.Id,
            _storage.BuildPublicUrl(Request, stored),
            stored.OriginalName,
            stored.MimeType,
            stored.SizeBytes));
    }

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
    {
        var opened = await _storage.OpenAsync(id, ct);
        if (opened is null) return NotFound();
        var (stream, mime, name) = opened.Value;
        return File(stream, mime, name);
    }
}
