namespace Trendly.Models;

public class Wallet
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Currency { get; set; } = "UZS";

    public decimal CurrentBalance { get; set; }
    public decimal HoldBalance { get; set; }
    public decimal PendingBalance { get; set; }
    public decimal RequestedPayout { get; set; }
    public decimal TotalPaid { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
    public ICollection<WalletTransaction> Transactions { get; set; } = new List<WalletTransaction>();
}
