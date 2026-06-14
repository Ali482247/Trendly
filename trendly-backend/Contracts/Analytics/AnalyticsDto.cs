namespace Trendly.Contracts.Analytics;

public record AnalyticsProjectDto
{
    public Guid Id { get; init; }
    public string Name { get; init; } = string.Empty;
}

public record AnalyticsTemplateDto
{
    public Guid Id { get; init; }
    public Guid? CampaignId { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Period { get; init; } = string.Empty;
    public string Metric { get; init; } = string.Empty;
    public string ValueFormat { get; init; } = string.Empty;
    public string Visualization { get; init; } = string.Empty;
    public string Size { get; init; } = string.Empty;
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
}

public record UpsertAnalyticsTemplateRequest
{
    public Guid? CampaignId { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Period { get; init; } = string.Empty;
    public string Metric { get; init; } = string.Empty;
    public string ValueFormat { get; init; } = string.Empty;
    public string Visualization { get; init; } = string.Empty;
    public string Size { get; init; } = string.Empty;
}
