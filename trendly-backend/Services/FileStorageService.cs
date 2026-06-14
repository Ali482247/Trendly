using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Minio;
using Minio.DataModel.Args;
using Minio.Exceptions;
using Trendly.Data;
using Trendly.Options;

namespace Trendly.Services;

public interface IFileStorageService
{
    Task<Models.File> StoreAsync(IFormFile file, Guid? uploadedByUserId, CancellationToken ct = default);

    /// <summary>
    /// Stores arbitrary stream content as a new file row. Used by ingestion paths
    /// (e.g. avatar re-hosting) where there is no IFormFile.
    /// </summary>
    Task<Models.File> StoreAsync(
        Stream content,
        string fileName,
        string contentType,
        Guid? uploadedByUserId,
        CancellationToken ct = default);

    string BuildPublicUrl(HttpRequest request, Models.File file);

    Task<(Stream Stream, string MimeType, string OriginalName)?> OpenAsync(Guid fileId, CancellationToken ct = default);

    /// <summary>
    /// Hard-deletes both the DB row and the stored object. No-op if the row is missing.
    /// </summary>
    Task DeleteAsync(Guid fileId, CancellationToken ct = default);
}

public class FileStorageService : IFileStorageService
{
    private readonly ApplicationDbContext _db;
    private readonly IMinioClient _minio;
    private readonly MinioOptions _options;
    private readonly ILogger<FileStorageService> _logger;

    public FileStorageService(
        ApplicationDbContext db,
        IMinioClient minio,
        IOptions<MinioOptions> options,
        ILogger<FileStorageService> logger)
    {
        _db = db;
        _minio = minio;
        _options = options.Value;
        _logger = logger;
    }

    public async Task<Models.File> StoreAsync(IFormFile file, Guid? uploadedByUserId, CancellationToken ct = default)
    {
        if (file.Length == 0) throw new InvalidOperationException("file.empty");
        await using var stream = file.OpenReadStream();
        return await StoreAsync(stream, file.FileName, file.ContentType ?? "application/octet-stream", uploadedByUserId, ct);
    }

    public async Task<Models.File> StoreAsync(
        Stream content,
        string fileName,
        string contentType,
        Guid? uploadedByUserId,
        CancellationToken ct = default)
    {
        var ext = Path.GetExtension(fileName);
        var storedName = $"{Guid.NewGuid():N}{ext}";
        var mime = string.IsNullOrEmpty(contentType) ? "application/octet-stream" : contentType;

        // Spool to a temp file so we can hash + know the size + upload deterministically
        // without buffering large payloads in memory. ASP.NET's IFormFile already buffers
        // to disk past 64KB, so this is the same trade-off applied uniformly.
        var tempPath = Path.GetTempFileName();
        long sizeBytes;
        string checksum;
        try
        {
            await using (var temp = System.IO.File.Create(tempPath))
            {
                await content.CopyToAsync(temp, ct);
                sizeBytes = temp.Length;
                temp.Position = 0;
                using var sha = SHA256.Create();
                checksum = Convert.ToHexString(await sha.ComputeHashAsync(temp, ct)).ToLowerInvariant();
            }

            if (sizeBytes == 0) throw new InvalidOperationException("file.empty");

            await using (var upload = System.IO.File.OpenRead(tempPath))
            {
                await _minio.PutObjectAsync(new PutObjectArgs()
                    .WithBucket(_options.Bucket)
                    .WithObject(storedName)
                    .WithStreamData(upload)
                    .WithObjectSize(sizeBytes)
                    .WithContentType(mime), ct);
            }
        }
        finally
        {
            try { System.IO.File.Delete(tempPath); } catch { /* best effort */ }
        }

        var row = new Models.File
        {
            Id = Guid.NewGuid(),
            UploadedByUserId = uploadedByUserId,
            Type = InferType(mime),
            OriginalName = fileName,
            StoragePath = storedName,
            MimeType = mime,
            SizeBytes = sizeBytes,
            Checksum = checksum,
        };
        _db.Files.Add(row);
        await _db.SaveChangesAsync(ct);
        return row;
    }

    public string BuildPublicUrl(HttpRequest request, Models.File file)
    {
        return $"{request.Scheme}://{request.Host}/api/v1/files/{file.Id}";
    }

    public async Task<(Stream, string, string)?> OpenAsync(Guid fileId, CancellationToken ct = default)
    {
        var row = await _db.Files.FirstOrDefaultAsync(f => f.Id == fileId, ct);
        if (row is null) return null;

        var ms = new MemoryStream();
        try
        {
            await _minio.GetObjectAsync(new GetObjectArgs()
                .WithBucket(_options.Bucket)
                .WithObject(row.StoragePath)
                .WithCallbackStream(async (s, token) => await s.CopyToAsync(ms, token)), ct);
        }
        catch (ObjectNotFoundException)
        {
            await ms.DisposeAsync();
            return null;
        }

        ms.Position = 0;
        return (ms, row.MimeType, row.OriginalName);
    }

    public async Task DeleteAsync(Guid fileId, CancellationToken ct = default)
    {
        var row = await _db.Files.FirstOrDefaultAsync(f => f.Id == fileId, ct);
        if (row is null) return;

        try
        {
            await _minio.RemoveObjectAsync(new RemoveObjectArgs()
                .WithBucket(_options.Bucket)
                .WithObject(row.StoragePath), ct);
        }
        catch (Exception ex)
        {
            // Best-effort; if the object delete fails we still drop the DB row so the
            // app's view stays consistent. Orphaned objects can be reaped later.
            _logger.LogWarning(ex, "MinIO RemoveObject failed for {Object}; dropping DB row anyway.", row.StoragePath);
        }

        _db.Files.Remove(row);
        await _db.SaveChangesAsync(ct);
    }

    private static Models.FileType InferType(string? mime)
    {
        if (string.IsNullOrEmpty(mime)) return Models.FileType.Document;
        if (mime.StartsWith("image/", StringComparison.OrdinalIgnoreCase)) return Models.FileType.Image;
        if (mime.StartsWith("video/", StringComparison.OrdinalIgnoreCase)) return Models.FileType.Video;
        if (mime.StartsWith("audio/", StringComparison.OrdinalIgnoreCase)) return Models.FileType.Audio;
        return Models.FileType.Document;
    }
}
