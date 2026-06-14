using Trendly.Models;

namespace Trendly.Contracts.Companies;

public record CompanyProfileDto
{
    public Guid Id { get; init; }
    public Guid BrandProfileId { get; init; }
    public Guid? CategoryId { get; init; }
    public string Name { get; init; } = string.Empty;
    public string? Description { get; init; }
    public SpecialCategory SpecialCategory { get; init; }
    public string? WebsiteUrl { get; init; }
    public List<string> Products { get; init; } = new();
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
}

public record CreateCompanyProfileRequest
{
    public Guid BrandProfileId { get; init; }
    public Guid? CategoryId { get; init; }
    public string Name { get; init; } = string.Empty;
    public string? Description { get; init; }
    public SpecialCategory SpecialCategory { get; init; } = SpecialCategory.None;
    public string? WebsiteUrl { get; init; }
    public List<string>? Products { get; init; }
}

public record UpdateCompanyProfileRequest
{
    public Guid? CategoryId { get; init; }
    public string? Name { get; init; }
    public string? Description { get; init; }
    public SpecialCategory? SpecialCategory { get; init; }
    public string? WebsiteUrl { get; init; }
    public List<string>? Products { get; init; }
}
