using Trendly.Models;

namespace Trendly.Contracts.Wallet;

public record BalanceResponseDto
{
    public decimal CurrentBalance { get; init; }
    public decimal HoldBalance { get; init; }
    public decimal TotalBalance { get; init; }
    public decimal PendingBalance { get; init; }
    public decimal RequestedPayout { get; init; }
    public decimal TotalPaid { get; init; }
    public string Currency { get; init; } = "UZS";
}

public record WalletTransactionDto
{
    public Guid Id { get; init; }
    public string TransactionNumber { get; init; } = string.Empty;
    public decimal Amount { get; init; }
    public WalletTransactionType Type { get; init; }
    public string? Provider { get; init; }
    public WalletTransactionStatus Status { get; init; }
    public Guid? CampaignId { get; init; }
    public string? Comment { get; init; }
    public DateTime CreatedAt { get; init; }
}

public record TopUpRequest
{
    public decimal Amount { get; init; }
    public string Provider { get; init; } = string.Empty;
}

public record WithdrawRequest
{
    public decimal Amount { get; init; }
    public string? DestinationAccount { get; init; }
    public string? Comment { get; init; }
}
