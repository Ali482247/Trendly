using System.Text.Json;

namespace Trendly.Models;

public class SocialAccountDemographics
{
    public Guid Id { get; set; }
    public Guid SocialAccountId { get; set; }
    public JsonDocument? AgeBuckets { get; set; }
    public JsonDocument? GenderBreakdown { get; set; }
    public JsonDocument? TopCountries { get; set; }
    public JsonDocument? TopCities { get; set; }
    public JsonDocument? TopLanguages { get; set; }
    public DateTime? LastSyncedAt { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public SocialAccount SocialAccount { get; set; } = null!;
}
