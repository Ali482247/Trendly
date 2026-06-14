using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Social;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record SsoOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface ISsoConnectionService
{
    Task<SsoOutcome<SsoConnectionDto>> UpsertAsync(Guid userId, UpsertSsoConnectionRequest req, CancellationToken ct = default);
    Task<SsoOutcome<object>> RemoveAsync(Guid userId, Guid connectionId, CancellationToken ct = default);
    Task<IReadOnlyList<SsoConnectionDto>> ListMineAsync(Guid userId, CancellationToken ct = default);
}

public class SsoConnectionService : ISsoConnectionService
{
    private readonly ApplicationDbContext _db;
    public SsoConnectionService(ApplicationDbContext db) { _db = db; }

    public async Task<SsoOutcome<SsoConnectionDto>> UpsertAsync(Guid userId, UpsertSsoConnectionRequest req, CancellationToken ct = default)
    {
        var row = await _db.UserSsoConnections
            .FirstOrDefaultAsync(c => c.Provider == req.Provider && c.ExternalId == req.ExternalId, ct);

        if (row is not null && row.UserId != userId) return new(false, "sso.already_linked", null);

        if (row is null)
        {
            row = new UserSsoConnection
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                Provider = req.Provider,
                ExternalId = req.ExternalId,
            };
            _db.UserSsoConnections.Add(row);
        }
        row.Email = req.Email;
        row.DisplayName = req.DisplayName;
        row.LastUsedAt = DateTime.UtcNow;
        row.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return new(true, null, Map(row));
    }

    public async Task<SsoOutcome<object>> RemoveAsync(Guid userId, Guid connectionId, CancellationToken ct = default)
    {
        var row = await _db.UserSsoConnections.FirstOrDefaultAsync(c => c.Id == connectionId, ct);
        if (row is null) return new(false, "sso.not_found", null);
        if (row.UserId != userId) return new(false, "sso.forbidden", null);
        _db.UserSsoConnections.Remove(row);
        await _db.SaveChangesAsync(ct);
        return new(true, null, new object());
    }

    public async Task<IReadOnlyList<SsoConnectionDto>> ListMineAsync(Guid userId, CancellationToken ct = default)
    {
        var rows = await _db.UserSsoConnections.Where(c => c.UserId == userId).ToListAsync(ct);
        return rows.Select(Map).ToList();
    }

    private static SsoConnectionDto Map(UserSsoConnection c) => new()
    {
        Id = c.Id,
        Provider = c.Provider,
        ExternalId = c.ExternalId,
        Email = c.Email,
        DisplayName = c.DisplayName,
        LastUsedAt = c.LastUsedAt,
        CreatedAt = c.CreatedAt,
    };
}
