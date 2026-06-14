using System.Text.Json;
using Trendly.Models;

namespace Trendly.Contracts.Campaigns;

public record CampaignDto
{
    public Guid Id { get; init; }
    public Guid BrandProfileId { get; init; }
    public string? BrandName { get; init; }
    public Guid? CompanyProfileId { get; init; }
    public Guid? CoverFileId { get; init; }
    public string? CoverUrl { get; init; }
    public string? Name { get; init; }
    public string? Description { get; init; }
    public CampaignStatus Status { get; init; }
    public CampaignVisibility Visibility { get; init; }

    public CampaignGoal? Goal { get; init; }
    public List<string> Platforms { get; init; } = new();
    public List<string> ContentTypes { get; init; } = new();

    public SearchMode? SearchMode { get; init; }
    public Country? SearchCountry { get; init; }
    public List<string> SearchLanguages { get; init; } = new();
    public List<string> SearchRegions { get; init; } = new();
    public SearchGender? SearchGender { get; init; }
    public int? SearchAgeFrom { get; init; }
    public int? SearchAgeTo { get; init; }
    public string? SearchProfession { get; init; }
    public decimal? SearchEngagementRate { get; init; }
    public decimal? SearchRating { get; init; }
    public List<Guid> SearchNicheIds { get; init; } = new();

    public List<string> KeyTalkingPoints { get; init; } = new();
    public string? AdditionalInstructions { get; init; }
    public JsonDocument? PlatformInstructions { get; init; }
    public List<string> DoList { get; init; } = new();
    public List<string> DontList { get; init; } = new();
    public List<Guid> MaterialFileIds { get; init; } = new();

    public string? ToneOfVoice { get; init; }
    public List<string> VisualsDoList { get; init; } = new();
    public List<string> VisualsDontList { get; init; } = new();
    public List<string> ColorPalette { get; init; } = new();
    public string? BrandGuideMood { get; init; }
    public string? ExtraNotes { get; init; }

    public CampaignModel? CampaignModel { get; init; }
    public decimal? Budget { get; init; }
    public string Currency { get; init; } = "UZS";
    public decimal? Bid { get; init; }
    public ActionType? ActionType { get; init; }
    public string? BarterProduct { get; init; }
    public decimal? BarterRetailPrice { get; init; }
    public bool PaymentAfterPublication { get; init; }

    public string? Summary { get; init; }
    public KpiType? KpiType { get; init; }
    public decimal? KpiTargetValue { get; init; }
    public List<string> KpiActions { get; init; } = new();
    public string? InvoiceText { get; init; }

    public int DefaultMaxIterations { get; init; }

    public DateOnly? DraftDueDate { get; init; }
    public DateOnly? PostingDate { get; init; }
    public DateTime? StartAt { get; init; }
    public DateTime? EndAt { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
}

public record UpsertCampaignRequest
{
    public Guid BrandProfileId { get; init; }
    public Guid? CompanyProfileId { get; init; }
    public Guid? CoverFileId { get; init; }
    public string? Name { get; init; }
    public string? Description { get; init; }
    public CampaignVisibility? Visibility { get; init; }

    public CampaignGoal? Goal { get; init; }
    public List<string>? Platforms { get; init; }
    public List<string>? ContentTypes { get; init; }

    public SearchMode? SearchMode { get; init; }
    public Country? SearchCountry { get; init; }
    public List<string>? SearchLanguages { get; init; }
    public List<string>? SearchRegions { get; init; }
    public SearchGender? SearchGender { get; init; }
    public int? SearchAgeFrom { get; init; }
    public int? SearchAgeTo { get; init; }
    public string? SearchProfession { get; init; }
    public decimal? SearchEngagementRate { get; init; }
    public decimal? SearchRating { get; init; }
    public List<Guid>? SearchNicheIds { get; init; }

    public List<string>? KeyTalkingPoints { get; init; }
    public string? AdditionalInstructions { get; init; }
    public JsonDocument? PlatformInstructions { get; init; }
    public List<string>? DoList { get; init; }
    public List<string>? DontList { get; init; }
    public List<Guid>? MaterialFileIds { get; init; }

    public string? ToneOfVoice { get; init; }
    public List<string>? VisualsDoList { get; init; }
    public List<string>? VisualsDontList { get; init; }
    public List<string>? ColorPalette { get; init; }
    public string? BrandGuideMood { get; init; }
    public string? ExtraNotes { get; init; }

    public CampaignModel? CampaignModel { get; init; }
    public decimal? Budget { get; init; }
    public string? Currency { get; init; }
    public decimal? Bid { get; init; }
    public ActionType? ActionType { get; init; }
    public string? BarterProduct { get; init; }
    public decimal? BarterRetailPrice { get; init; }
    public bool? PaymentAfterPublication { get; init; }

    public string? Summary { get; init; }
    public KpiType? KpiType { get; init; }
    public decimal? KpiTargetValue { get; init; }
    public List<string>? KpiActions { get; init; }
    public string? InvoiceText { get; init; }

    public int? DefaultMaxIterations { get; init; }

    public DateOnly? DraftDueDate { get; init; }
    public DateOnly? PostingDate { get; init; }
    public DateTime? StartAt { get; init; }
    public DateTime? EndAt { get; init; }
}

public record CampaignListQuery
{
    public Guid? BrandProfileId { get; init; }
    public CampaignStatus? Status { get; init; }
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 20;
}

public record CampaignDiscoveryQuery
{
    public CampaignGoal? Goal { get; init; }
    public string? Platform { get; init; }
    public List<Guid>? CategoryIds { get; init; }
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 20;
}
