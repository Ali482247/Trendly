namespace Trendly.Contracts.Common;

public record PageRequest
{
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 20;
}

public record PageResponse<T>
{
    public int Page { get; init; }
    public int PageSize { get; init; }
    public long Total { get; init; }
    public IReadOnlyList<T> Items { get; init; } = Array.Empty<T>();
}
