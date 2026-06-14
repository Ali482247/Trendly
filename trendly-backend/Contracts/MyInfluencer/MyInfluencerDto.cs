namespace Trendly.Contracts.MyInfluencer;

public record MyInfluencerOverviewDto
{
    public int TotalCampaigns { get; init; }
    public decimal TotalRevenue { get; init; }
    public decimal AgencyShare { get; init; }
    public int TotalCampaignsDelta { get; init; }
    public int Followers { get; init; }
    public decimal EngagementRate { get; init; }
    public decimal AverageLikes { get; init; }
    public decimal AverageViews { get; init; }
    public GenderDemoDto? Gender { get; init; }
    public List<AgeDemoItem> AgeGroups { get; init; } = [];
    public List<GeoDemoItem> Geography { get; init; } = [];
    public List<RevenuePoint> RevenueHistory { get; init; } = [];
    public List<ContentTypeRow> ContentTypes { get; init; } = [];
    public List<CollabItem> Collabs { get; init; } = [];
    public AudienceQualityDto? AudienceQuality { get; init; }
}

public record GenderDemoDto
{
    public decimal MalePercent { get; init; }
    public decimal FemalePercent { get; init; }
}

public record AgeDemoItem
{
    public string Range { get; init; } = "";
    public decimal Percent { get; init; }
}

public record GeoDemoItem
{
    public string Country { get; init; } = "";
    public decimal Percent { get; init; }
}

public record RevenuePoint
{
    public string Month { get; init; } = "";
    public decimal Value { get; init; }
}

public record ContentTypeRow
{
    public string Type { get; init; } = "";
    public int Count { get; init; }
    public decimal AvgViews { get; init; }
    public decimal AvgLikes { get; init; }
    public decimal Er { get; init; }
}

public record CollabItem
{
    public string BrandName { get; init; } = "";
    public string? BrandAvatarUrl { get; init; }
    public string Description { get; init; } = "";
    public int PostCount { get; init; }
    public DateTime Date { get; init; }
}

public record AudienceQualityDto
{
    public decimal RealFollowers { get; init; } = 94;
    public decimal Suspicious { get; init; } = 4;
    public decimal MassFollowing { get; init; } = 4;
    public decimal Bots { get; init; } = 1;
}

public record MyInfluencerContractDto
{
    public Guid Id { get; init; }
    public string Model { get; init; } = "Percentage";
    public decimal CommissionRate { get; init; }
    public decimal InfluencerRate { get; init; }
    public decimal MinimumRate { get; init; }
    public int PaymentTermDays { get; init; }
    public int ContractTermMonths { get; init; }
    public string Status { get; init; } = "Active";
    public ContractChangeRequestDto? PendingRequest { get; init; }
    public List<ContractChangeRequestDto> RecentHistory { get; init; } = [];
    public DateTime CreatedAt { get; init; }
}

public record ContractChangeRequestDto
{
    public Guid Id { get; init; }
    public string NewModel { get; init; } = "";
    public decimal NewCommissionRate { get; init; }
    public decimal NewInfluencerRate { get; init; }
    public string? Comment { get; init; }
    public string Status { get; init; } = "Pending";
    public string? RequestedByName { get; init; }
    public string? RespondedByName { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime? RespondedAt { get; init; }
}

public record ProposeContractChangeRequest
{
    public string Model { get; init; } = "Percentage";
    public decimal CommissionRate { get; init; }
    public string? Comment { get; init; }
}

public record MyInfluencerCampaignDto
{
    public Guid CampaignId { get; init; }
    public string Name { get; init; } = "";
    public string? BrandName { get; init; }
    public string? BrandAvatarUrl { get; init; }
    public string StartDate { get; init; } = "";
    public string EndDate { get; init; } = "";
    public string Status { get; init; } = "";
    public int PostCount { get; init; }
    public long Reach { get; init; }
    public decimal Engagement { get; init; }
    public decimal Payment { get; init; }
    public int DaysLeft { get; init; }
}

public record MyInfluencerCampaignsDto
{
    public int Total { get; init; }
    public int Active { get; init; }
    public int Completed { get; init; }
    public decimal TotalRevenue { get; init; }
    public List<MyInfluencerCampaignDto> Items { get; init; } = [];
}

public record ContractHistoryItemDto
{
    public Guid Id { get; init; }
    public string Type { get; init; } = ""; // ChangeApproved | ChangePending | PaymentUpdated | ChangeRejected | InitialSigning
    public DateTime Date { get; init; }
    public string Status { get; init; } = ""; // Applied | Pending | Updated | Rejected | Signed
    public string? InitiatorName { get; init; }
    public string? InitiatorAvatarUrl { get; init; }
    public string? Note { get; init; }
    // For changes: before/after
    public Dictionary<string, string>? Before { get; init; }
    public Dictionary<string, string>? After { get; init; }
    public Dictionary<string, string>? Proposed { get; init; }
}
