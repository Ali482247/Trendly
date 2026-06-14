namespace Trendly.Contracts.Categories;

public record CategoryDto
{
    public Guid Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string NameUz { get; init; } = string.Empty;
    public string NameRu { get; init; } = string.Empty;
    public string NameEn { get; init; } = string.Empty;
}
