namespace Trendly.Models;

public class File
{
    public Guid Id { get; set; }
    public Guid? UploadedByUserId { get; set; }
    public FileType Type { get; set; }
    public string OriginalName { get; set; } = string.Empty;
    public string StoragePath { get; set; } = string.Empty;
    public string MimeType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public int? Width { get; set; }
    public int? Height { get; set; }
    public int? DurationSeconds { get; set; }
    public string? Checksum { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User? UploadedByUser { get; set; }
}
