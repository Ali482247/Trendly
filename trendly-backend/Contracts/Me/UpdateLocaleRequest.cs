using Trendly.Models;

namespace Trendly.Contracts.Me;

public record UpdateLocaleRequest
{
    public Locale Locale { get; init; }
}
