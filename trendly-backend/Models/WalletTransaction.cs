namespace Trendly.Models;

public class WalletTransaction
{
    public Guid Id { get; set; }
    public Guid WalletId { get; set; }
    public string TransactionNumber { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public WalletTransactionType Type { get; set; }
    public string? Provider { get; set; }
    public WalletTransactionStatus Status { get; set; } = WalletTransactionStatus.Pending;

    public Guid? CampaignId { get; set; }
    public string? Comment { get; set; }
    public string? DestinationAccount { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Wallet Wallet { get; set; } = null!;
    public Campaign? Campaign { get; set; }
}
