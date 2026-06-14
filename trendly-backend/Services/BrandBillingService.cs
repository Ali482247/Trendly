using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Brands;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record BrandBillingOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IBrandBillingService
{
    Task<BrandBillingOutcome<BrandBillingProfileDto>> GetForUserAsync(Guid userId, CancellationToken ct = default);
    Task<BrandBillingOutcome<BrandBillingProfileDto>> UpsertForUserAsync(Guid userId, BrandBillingProfileDto req, CancellationToken ct = default);
}

public class BrandBillingService : IBrandBillingService
{
    private readonly ApplicationDbContext _db;

    public BrandBillingService(ApplicationDbContext db) { _db = db; }

    public async Task<BrandBillingOutcome<BrandBillingProfileDto>> GetForUserAsync(Guid userId, CancellationToken ct = default)
    {
        var brandId = await ResolveBrandIdAsync(userId, ownerOnly: false, ct);
        if (brandId is null) return new(false, "billing.no_brand", null);

        var row = await _db.BrandBillingProfiles.FirstOrDefaultAsync(p => p.BrandProfileId == brandId, ct);
        return row is null ? new(true, null, new BrandBillingProfileDto()) : new(true, null, ToDto(row));
    }

    public async Task<BrandBillingOutcome<BrandBillingProfileDto>> UpsertForUserAsync(Guid userId, BrandBillingProfileDto req, CancellationToken ct = default)
    {
        var brandId = await ResolveBrandIdAsync(userId, ownerOnly: true, ct);
        if (brandId is null) return new(false, "billing.forbidden", null);

        var row = await _db.BrandBillingProfiles.FirstOrDefaultAsync(p => p.BrandProfileId == brandId, ct);
        if (row is null)
        {
            row = new BrandBillingProfile { Id = Guid.NewGuid(), BrandProfileId = brandId.Value };
            _db.BrandBillingProfiles.Add(row);
        }

        Apply(row, req);
        row.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return new(true, null, ToDto(row));
    }

    private async Task<Guid?> ResolveBrandIdAsync(Guid userId, bool ownerOnly, CancellationToken ct)
    {
        var query = _db.BrandProfileMembers.Where(m => m.UserId == userId && m.LeftAt == null);
        if (ownerOnly) query = query.Where(m => m.Role == BrandMemberRole.Owner);
        return await query.OrderBy(m => m.JoinedAt).Select(m => (Guid?)m.BrandProfileId).FirstOrDefaultAsync(ct);
    }

    private static void Apply(BrandBillingProfile row, BrandBillingProfileDto req)
    {
        row.CompanyName = req.CompanyName?.Trim() ?? string.Empty;
        row.Inn = req.Inn?.Trim() ?? string.Empty;
        row.Kpp = string.IsNullOrWhiteSpace(req.Kpp) ? null : req.Kpp.Trim();
        row.Ogrn = string.IsNullOrWhiteSpace(req.Ogrn) ? null : req.Ogrn.Trim();
        row.LegalAddress = req.LegalAddress?.Trim() ?? string.Empty;
        row.BankName = req.BankName?.Trim() ?? string.Empty;
        row.Bik = req.Bik?.Trim() ?? string.Empty;
        row.CorrespondentAccount = req.CorrespondentAccount?.Trim() ?? string.Empty;
        row.SettlementAccount = req.SettlementAccount?.Trim() ?? string.Empty;
        row.ContactPerson = req.ContactPerson?.Trim() ?? string.Empty;
        row.Position = req.Position?.Trim() ?? string.Empty;
        row.Email = req.Email?.Trim() ?? string.Empty;
        row.Phone = req.Phone?.Trim() ?? string.Empty;
        row.DocumentUrls = req.DocumentUrls?.ToList() ?? new();
        row.IsDataAccurate = req.IsDataAccurate;
        row.TermsAccepted = req.TermsAccepted;
    }

    private static BrandBillingProfileDto ToDto(BrandBillingProfile p) => new()
    {
        CompanyName = p.CompanyName,
        Inn = p.Inn,
        Kpp = p.Kpp,
        Ogrn = p.Ogrn,
        LegalAddress = p.LegalAddress,
        BankName = p.BankName,
        Bik = p.Bik,
        CorrespondentAccount = p.CorrespondentAccount,
        SettlementAccount = p.SettlementAccount,
        ContactPerson = p.ContactPerson,
        Position = p.Position,
        Email = p.Email,
        Phone = p.Phone,
        DocumentUrls = p.DocumentUrls,
        IsDataAccurate = p.IsDataAccurate,
        TermsAccepted = p.TermsAccepted,
    };
}
