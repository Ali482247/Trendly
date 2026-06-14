namespace Trendly.Services.Social;

/// <summary>
/// Re-hosts a remote avatar URL (Meta CDN) into our <see cref="IFileStorageService"/>.
/// Used by the influencer sync worker so every profile picture lives behind
/// /api/v1/files/{id} regardless of whether the source CDN URL has expired.
/// </summary>
public interface IInfluencerAvatarService
{
    /// <summary>
    /// Downloads <paramref name="remoteUrl"/>, persists it via the file storage,
    /// returns the new file id. If <paramref name="previousFileId"/> is set and
    /// a new file was stored, the previous one is deleted on a best-effort basis.
    /// Returns null if the URL is empty or the fetch failed.
    /// </summary>
    Task<Guid?> DownloadAndStoreAsync(Guid? previousFileId, string? remoteUrl, CancellationToken ct = default);
}
