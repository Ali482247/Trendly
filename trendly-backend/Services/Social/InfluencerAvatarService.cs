namespace Trendly.Services.Social;

public class InfluencerAvatarService : IInfluencerAvatarService
{
    private readonly IHttpClientFactory _http;
    private readonly IFileStorageService _files;
    private readonly ILogger<InfluencerAvatarService> _logger;

    private const long MaxAvatarBytes = 8 * 1024 * 1024;
    private static readonly TimeSpan DownloadTimeout = TimeSpan.FromSeconds(15);

    public InfluencerAvatarService(
        IHttpClientFactory http,
        IFileStorageService files,
        ILogger<InfluencerAvatarService> logger)
    {
        _http = http; _files = files; _logger = logger;
    }

    public async Task<Guid?> DownloadAndStoreAsync(Guid? previousFileId, string? remoteUrl, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(remoteUrl)) return null;
        if (!Uri.TryCreate(remoteUrl, UriKind.Absolute, out var uri)) return null;
        if (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps) return null;

        try
        {
            var client = _http.CreateClient();
            client.Timeout = DownloadTimeout;

            using var response = await client.GetAsync(uri, HttpCompletionOption.ResponseHeadersRead, ct);
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogDebug("Avatar fetch failed for {Url}: HTTP {Status}", uri, (int)response.StatusCode);
                return null;
            }

            var contentLength = response.Content.Headers.ContentLength;
            if (contentLength is { } len && len > MaxAvatarBytes)
            {
                _logger.LogWarning("Avatar too large ({Size} bytes) for {Url}", len, uri);
                return null;
            }

            var contentType = response.Content.Headers.ContentType?.MediaType ?? "image/jpeg";
            var extension = ExtensionFromContentType(contentType);
            if (extension is null)
            {
                _logger.LogWarning("Avatar content-type rejected: {Type}", contentType);
                return null;
            }

            await using var ms = new MemoryStream();
            await using (var src = await response.Content.ReadAsStreamAsync(ct))
            {
                var buffer = new byte[81920];
                long total = 0;
                int read;
                while ((read = await src.ReadAsync(buffer, ct)) > 0)
                {
                    total += read;
                    if (total > MaxAvatarBytes)
                    {
                        _logger.LogWarning("Avatar exceeded size cap mid-stream from {Url}", uri);
                        return null;
                    }
                    await ms.WriteAsync(buffer.AsMemory(0, read), ct);
                }
            }

            ms.Position = 0;
            var stored = await _files.StoreAsync(
                content: ms,
                fileName: $"avatar{extension}",
                contentType: contentType,
                uploadedByUserId: null,
                ct: ct);

            if (previousFileId is { } prev && prev != stored.Id)
            {
                try { await _files.DeleteAsync(prev, ct); }
                catch (Exception ex) { _logger.LogWarning(ex, "Failed to delete previous avatar {FileId}", prev); }
            }

            return stored.Id;
        }
        catch (OperationCanceledException) { throw; }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Avatar download failed for {Url}", uri);
            return null;
        }
    }

    private static string? ExtensionFromContentType(string contentType) =>
        contentType.ToLowerInvariant() switch
        {
            "image/jpeg" or "image/jpg" => ".jpg",
            "image/png" => ".png",
            "image/webp" => ".webp",
            "image/gif" => ".gif",
            _ => null,
        };
}
