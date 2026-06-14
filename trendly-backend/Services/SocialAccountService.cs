using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Social;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record SocialOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface ISocialAccountService
{
    Task<SocialOutcome<SocialAccountDto>> ConnectAsync(Guid userId, ConnectSocialAccountRequest req, CancellationToken ct = default);
    Task<SocialOutcome<object>> DisconnectAsync(Guid userId, Guid socialAccountId, CancellationToken ct = default);
    Task<IReadOnlyList<SocialAccountDto>> ListMineAsync(Guid userId, CancellationToken ct = default);
}

public class SocialAccountService : ISocialAccountService
{
    private readonly ApplicationDbContext _db;
    public SocialAccountService(ApplicationDbContext db) { _db = db; }

    public async Task<SocialOutcome<SocialAccountDto>> ConnectAsync(Guid userId, ConnectSocialAccountRequest req, CancellationToken ct = default)
    {
        var profile = await _db.InfluencerProfiles.FirstOrDefaultAsync(p => p.UserId == userId, ct);
        if (profile is null) return new(false, "social.not_influencer", null);

        var existing = await _db.SocialAccounts.FirstOrDefaultAsync(sa => sa.Provider == req.Provider && sa.ExternalId == req.ExternalId, ct);
        if (existing is not null && existing.InfluencerProfileId != profile.Id)
            return new(false, "social.already_linked", null);

        var row = existing ?? new SocialAccount
        {
            Id = Guid.NewGuid(),
            InfluencerProfileId = profile.Id,
            Provider = req.Provider,
            ExternalId = req.ExternalId,
        };
        row.Handle = req.Handle;
        row.IsPrimary = req.IsPrimary;
        row.LastSyncedAt = null;
        if (existing is null) _db.SocialAccounts.Add(row);

        if (!string.IsNullOrEmpty(req.AccessToken))
        {
            var token = await _db.SocialAccountTokens.FirstOrDefaultAsync(t => t.SocialAccountId == row.Id, ct);
            if (token is null)
            {
                token = new SocialAccountToken { Id = Guid.NewGuid(), SocialAccountId = row.Id };
                _db.SocialAccountTokens.Add(token);
            }
            token.AccessToken = req.AccessToken;
            token.RefreshToken = req.RefreshToken;
            token.Scopes = req.Scopes;
            token.ExpiresAt = req.TokenExpiresAt;
            token.UpdatedAt = DateTime.UtcNow;
        }

        if (req.IsPrimary)
        {
            await _db.SocialAccounts
                .Where(sa => sa.InfluencerProfileId == profile.Id && sa.Id != row.Id && sa.IsPrimary)
                .ExecuteUpdateAsync(u => u.SetProperty(x => x.IsPrimary, false), ct);
        }

        await _db.SaveChangesAsync(ct);
        return new(true, null, new SocialAccountDto
        {
            Id = row.Id,
            InfluencerProfileId = row.InfluencerProfileId,
            Provider = row.Provider,
            ExternalId = row.ExternalId,
            Handle = row.Handle,
            IsPrimary = row.IsPrimary,
            LastSyncedAt = row.LastSyncedAt,
        });
    }

    public async Task<SocialOutcome<object>> DisconnectAsync(Guid userId, Guid socialAccountId, CancellationToken ct = default)
    {
        var row = await _db.SocialAccounts.Include(s => s.InfluencerProfile).FirstOrDefaultAsync(s => s.Id == socialAccountId, ct);
        if (row is null) return new(false, "social.not_found", null);
        if (row.InfluencerProfile?.UserId != userId) return new(false, "social.forbidden", null);

        _db.SocialAccounts.Remove(row);
        await _db.SaveChangesAsync(ct);
        return new(true, null, new object());
    }

    public async Task<IReadOnlyList<SocialAccountDto>> ListMineAsync(Guid userId, CancellationToken ct = default)
    {
        var p = await _db.InfluencerProfiles.FirstOrDefaultAsync(x => x.UserId == userId, ct);
        if (p is null) return Array.Empty<SocialAccountDto>();
        var rows = await _db.SocialAccounts.Where(sa => sa.InfluencerProfileId == p.Id).ToListAsync(ct);
        return rows.Select(r => new SocialAccountDto
        {
            Id = r.Id,
            InfluencerProfileId = r.InfluencerProfileId,
            Provider = r.Provider,
            ExternalId = r.ExternalId,
            Handle = r.Handle,
            IsPrimary = r.IsPrimary,
            LastSyncedAt = r.LastSyncedAt,
        }).ToList();
    }
}
