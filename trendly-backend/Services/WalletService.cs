using Microsoft.EntityFrameworkCore;
using Npgsql;
using Trendly.Contracts.Wallet;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record WalletOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IWalletService
{
    Task<BalanceResponseDto> GetBalanceAsync(Guid userId, CancellationToken ct = default);
    Task<IReadOnlyList<WalletTransactionDto>> GetHistoryAsync(Guid userId, string? direction, CancellationToken ct = default);
    Task<WalletOutcome<WalletTransactionDto>> RequestTopUpAsync(Guid userId, TopUpRequest req, CancellationToken ct = default);
    Task<WalletOutcome<WalletTransactionDto>> RequestWithdrawalAsync(Guid userId, WithdrawRequest req, CancellationToken ct = default);
}

public class WalletService : IWalletService
{
    private readonly ApplicationDbContext _db;

    public WalletService(ApplicationDbContext db) { _db = db; }

    public async Task<BalanceResponseDto> GetBalanceAsync(Guid userId, CancellationToken ct = default)
    {
        var wallet = await GetOrCreateAsync(userId, ct);
        return ToBalanceDto(wallet);
    }

    public async Task<IReadOnlyList<WalletTransactionDto>> GetHistoryAsync(Guid userId, string? direction, CancellationToken ct = default)
    {
        var wallet = await GetOrCreateAsync(userId, ct);
        var query = _db.WalletTransactions.Where(t => t.WalletId == wallet.Id);

        if (!string.IsNullOrWhiteSpace(direction) && !string.Equals(direction, "all", StringComparison.OrdinalIgnoreCase))
        {
            var inTypes = new[] { WalletTransactionType.TopUp, WalletTransactionType.Refund };
            query = string.Equals(direction, "in", StringComparison.OrdinalIgnoreCase)
                ? query.Where(t => inTypes.Contains(t.Type))
                : query.Where(t => !inTypes.Contains(t.Type));
        }

        var rows = await query.OrderByDescending(t => t.CreatedAt).ToListAsync(ct);
        return rows.Select(ToDto).ToList();
    }

    public async Task<WalletOutcome<WalletTransactionDto>> RequestTopUpAsync(Guid userId, TopUpRequest req, CancellationToken ct = default)
    {
        if (req.Amount <= 0) return new(false, "wallet.invalid_amount", null);
        if (string.IsNullOrWhiteSpace(req.Provider)) return new(false, "wallet.provider_required", null);

        var wallet = await GetOrCreateAsync(userId, ct);

        var tx = new WalletTransaction
        {
            Id = Guid.NewGuid(),
            WalletId = wallet.Id,
            TransactionNumber = NextNumber(),
            Amount = req.Amount,
            Type = WalletTransactionType.TopUp,
            Provider = req.Provider.Trim(),
            Status = WalletTransactionStatus.Success,
        };

        wallet.CurrentBalance += req.Amount;
        wallet.UpdatedAt = DateTime.UtcNow;
        _db.WalletTransactions.Add(tx);
        await _db.SaveChangesAsync(ct);

        return new(true, null, ToDto(tx));
    }

    public async Task<WalletOutcome<WalletTransactionDto>> RequestWithdrawalAsync(Guid userId, WithdrawRequest req, CancellationToken ct = default)
    {
        if (req.Amount <= 0) return new(false, "wallet.invalid_amount", null);

        var wallet = await GetOrCreateAsync(userId, ct);
        if (wallet.CurrentBalance < req.Amount) return new(false, "wallet.insufficient_funds", null);

        var tx = new WalletTransaction
        {
            Id = Guid.NewGuid(),
            WalletId = wallet.Id,
            TransactionNumber = NextNumber(),
            Amount = req.Amount,
            Type = WalletTransactionType.Payout,
            Provider = "manual",
            Status = WalletTransactionStatus.Pending,
            DestinationAccount = req.DestinationAccount?.Trim(),
            Comment = req.Comment?.Trim(),
        };

        wallet.CurrentBalance -= req.Amount;
        wallet.RequestedPayout += req.Amount;
        wallet.UpdatedAt = DateTime.UtcNow;
        _db.WalletTransactions.Add(tx);
        await _db.SaveChangesAsync(ct);

        return new(true, null, ToDto(tx));
    }

    private async Task<Wallet> GetOrCreateAsync(Guid userId, CancellationToken ct)
    {
        var wallet = await _db.Wallets.FirstOrDefaultAsync(w => w.UserId == userId, ct);
        if (wallet is not null) return wallet;

        wallet = new Wallet { Id = Guid.NewGuid(), UserId = userId };
        _db.Wallets.Add(wallet);
        try
        {
            await _db.SaveChangesAsync(ct);
            return wallet;
        }
        catch (DbUpdateException ex) when (
            ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            _db.Entry(wallet).State = EntityState.Detached;
            return await _db.Wallets.FirstAsync(w => w.UserId == userId, ct);
        }
    }

    private static string NextNumber() =>
        $"TR-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..8].ToUpperInvariant()}";

    private static BalanceResponseDto ToBalanceDto(Wallet w) => new()
    {
        CurrentBalance = w.CurrentBalance,
        HoldBalance = w.HoldBalance,
        TotalBalance = w.CurrentBalance + w.HoldBalance,
        PendingBalance = w.PendingBalance,
        RequestedPayout = w.RequestedPayout,
        TotalPaid = w.TotalPaid,
        Currency = w.Currency,
    };

    private static WalletTransactionDto ToDto(WalletTransaction t) => new()
    {
        Id = t.Id,
        TransactionNumber = t.TransactionNumber,
        Amount = t.Amount,
        Type = t.Type,
        Provider = t.Provider,
        Status = t.Status,
        CampaignId = t.CampaignId,
        Comment = t.Comment,
        CreatedAt = t.CreatedAt,
    };
}
