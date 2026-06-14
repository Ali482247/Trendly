using System.ComponentModel.DataAnnotations;

namespace Trendly.Contracts.Influencers;

public record InfluencerFolderDto
{
    public Guid Id { get; init; }
    public Guid BrandProfileId { get; init; }
    public string Name { get; init; } = string.Empty;
    public int InfluencerCount { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
}

public record InfluencerFolderItemDto
{
    public Guid Id { get; init; }
    public Guid FolderId { get; init; }
    public Guid InfluencerProfileId { get; init; }
    public string? Note { get; init; }
    public DateTime AddedAt { get; init; }

    public InfluencerSummaryDto Influencer { get; init; } = new();
}

public record CreateInfluencerFolderRequest
{
    [Required, MaxLength(120)]
    public string Name { get; init; } = string.Empty;
}

public record RenameInfluencerFolderRequest
{
    [Required, MaxLength(120)]
    public string Name { get; init; } = string.Empty;
}

public record AddFolderItemRequest
{
    [Required]
    public Guid InfluencerProfileId { get; init; }
    [MaxLength(2000)]
    public string? Note { get; init; }
}

public record SetFolderItemsRequest
{
    public List<Guid> InfluencerProfileIds { get; init; } = new();
}
