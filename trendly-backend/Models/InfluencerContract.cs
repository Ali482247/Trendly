namespace Trendly.Models;

public enum CommissionModel { Percentage, Fixed, FullToInfluencer }
public enum ContractStatus { Active, PendingChange, Terminated }
public enum ChangeRequestStatus { Pending, Approved, Rejected }

public class InfluencerContract
{
    public Guid Id { get; set; }
    public Guid AgencyId { get; set; }
    public Guid InfluencerProfileId { get; set; }
    public CommissionModel Model { get; set; } = CommissionModel.Percentage;
    public decimal CommissionRate { get; set; } = 20;
    public decimal MinimumRate { get; set; }
    public int PaymentTermDays { get; set; } = 14;
    public int ContractTermMonths { get; set; } = 12;
    public ContractStatus Status { get; set; } = ContractStatus.Active;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Agency Agency { get; set; } = null!;
    public InfluencerProfile InfluencerProfile { get; set; } = null!;
    public ICollection<ContractChangeRequest> ChangeRequests { get; set; } = [];
}

public class ContractChangeRequest
{
    public Guid Id { get; set; }
    public Guid ContractId { get; set; }
    public Guid RequestedByUserId { get; set; }
    public CommissionModel NewModel { get; set; }
    public decimal NewCommissionRate { get; set; }
    public string? Comment { get; set; }
    public ChangeRequestStatus Status { get; set; } = ChangeRequestStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? RespondedAt { get; set; }
    public string? RespondedByName { get; set; }

    public InfluencerContract Contract { get; set; } = null!;
    public User RequestedByUser { get; set; } = null!;
}
