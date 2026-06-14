using System.ComponentModel.DataAnnotations;

namespace Trendly.Options;

public class JwtOptions
{
    public const string SectionName = "Jwt";

    [Required, MinLength(32)]
    public string Key { get; set; } = string.Empty;

    [Required, MinLength(1)]
    public string Issuer { get; set; } = string.Empty;

    [Required, MinLength(1)]
    public string Audience { get; set; } = string.Empty;

    [Range(1, int.MaxValue)]
    public int AccessTokenExpirationMinutes { get; set; }

    [Range(1, int.MaxValue)]
    public int RefreshTokenExpirationDays { get; set; }
}
