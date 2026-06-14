using System.Text.Json;

namespace Trendly.Models;

public class Campaign
{
    // Identity
    public Guid Id { get; set; }
    public Guid BrandProfileId { get; set; }
    public Guid? CompanyProfileId { get; set; }
    public Guid? CoverFileId { get; set; }
    public string? Name { get; set; }
    public string? Description { get; set; }
    public CampaignStatus Status { get; set; } = CampaignStatus.Draft;
    public CampaignVisibility Visibility { get; set; } = CampaignVisibility.Public;

    // Content & Goal
    public CampaignGoal? Goal { get; set; }
    public List<string> Platforms { get; set; } = new();
    public List<string> ContentTypes { get; set; } = new();

    // Search / Audience
    public SearchMode? SearchMode { get; set; }
    public Country? SearchCountry { get; set; }
    public List<string> SearchLanguages { get; set; } = new();
    public List<string> SearchRegions { get; set; } = new();
    public SearchGender? SearchGender { get; set; }
    public int? SearchAgeFrom { get; set; }
    public int? SearchAgeTo { get; set; }
    public string? SearchProfession { get; set; }
    public decimal? SearchEngagementRate { get; set; }
    public decimal? SearchRating { get; set; }

    // Brief
    public List<string> KeyTalkingPoints { get; set; } = new();
    public string? AdditionalInstructions { get; set; }
    public JsonDocument? PlatformInstructions { get; set; }
    public List<string> DoList { get; set; } = new();
    public List<string> DontList { get; set; } = new();

    // Visual / Brand guide
    public string? ToneOfVoice { get; set; }
    public List<string> VisualsDoList { get; set; } = new();
    public List<string> VisualsDontList { get; set; } = new();
    public List<string> ColorPalette { get; set; } = new();
    public string? BrandGuideMood { get; set; }
    public string? ExtraNotes { get; set; }

    // Model & pricing
    public CampaignModel? CampaignModel { get; set; }
    public decimal? Budget { get; set; }
    public string Currency { get; set; } = "UZS";
    public decimal? Bid { get; set; }
    public ActionType? ActionType { get; set; }
    public string? BarterProduct { get; set; }
    public decimal? BarterRetailPrice { get; set; }
    public bool PaymentAfterPublication { get; set; }

    // Summary / Legal
    public string? Summary { get; set; }
    public KpiType? KpiType { get; set; }
    public decimal? KpiTargetValue { get; set; }
    public List<string> KpiActions { get; set; } = new();
    public string? InvoiceText { get; set; }

    // Flow
    public int DefaultMaxIterations { get; set; } = 3;

    // Dates
    public DateOnly? DraftDueDate { get; set; }
    public DateOnly? PostingDate { get; set; }
    public DateTime? StartAt { get; set; }
    public DateTime? EndAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public BrandProfile BrandProfile { get; set; } = null!;
    public CompanyProfile? CompanyProfile { get; set; }
    public File? CoverFile { get; set; }
    public ICollection<CampaignSearchNiche> SearchNiches { get; set; } = new List<CampaignSearchNiche>();
    public ICollection<CampaignMaterial> Materials { get; set; } = new List<CampaignMaterial>();
    public ICollection<Application> Applications { get; set; } = new List<Application>();
}
