using System.ComponentModel.DataAnnotations;

namespace Trendly.Options;

public class VerificationCodeOptions
{
    public const string SectionName = "VerificationCode";

    [Range(1, int.MaxValue)]
    public int MaxAttempts { get; set; }

    [Range(1, int.MaxValue)]
    public int TtlMinutes { get; set; }

    /// <summary>
    /// While SMS/email senders are stubbed, every generated code is this literal value.
    /// Remove once a real sender is wired.
    /// </summary>
    [Required, MinLength(1)]
    public string DevStaticCode { get; set; } = string.Empty;
}
