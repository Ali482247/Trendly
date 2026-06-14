namespace Trendly.Contracts.Users;

public record AdminProfileDto
{
    public Guid Id { get; init; }
    public string FullName { get; init; } = string.Empty;
}
