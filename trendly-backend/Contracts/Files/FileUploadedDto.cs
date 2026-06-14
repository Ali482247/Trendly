namespace Trendly.Contracts.Files;

public record FileUploadedDto(
    Guid Id,
    string Url,
    string OriginalName,
    string MimeType,
    long SizeBytes);
