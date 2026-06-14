using System.ComponentModel.DataAnnotations;

namespace Trendly.Options;

public class MinioOptions
{
    public const string SectionName = "Minio";

    [Required]
    public string Endpoint { get; set; } = string.Empty;

    [Required]
    public string AccessKey { get; set; } = string.Empty;

    [Required]
    public string SecretKey { get; set; } = string.Empty;

    [Required]
    public string Bucket { get; set; } = "trendly";

    public bool UseSsl { get; set; }

    public string Region { get; set; } = "us-east-1";
}
