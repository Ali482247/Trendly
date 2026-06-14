using System.ComponentModel.DataAnnotations;
using Trendly.Models;

namespace Trendly.Options;

public class LocaleOptions
{
    public const string SectionName = "Locale";

    /// <summary>
    /// Locale used when a request carries no Accept-Language header and no
    /// JWT locale claim, and when a user signs up without choosing one.
    /// </summary>
    [Required]
    public Locale Default { get; set; }
}
