using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Companies;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record CompanyOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface ICompanyProfileService
{
    Task<CompanyOutcome<IReadOnlyList<CompanyProfileDto>>> ListAsync(Guid userId, Guid brandId, CancellationToken ct = default);
    Task<CompanyOutcome<CompanyProfileDto>> GetAsync(Guid userId, Guid id, CancellationToken ct = default);
    Task<CompanyOutcome<CompanyProfileDto>> CreateAsync(Guid userId, CreateCompanyProfileRequest req, CancellationToken ct = default);
    Task<CompanyOutcome<CompanyProfileDto>> UpdateAsync(Guid userId, Guid id, UpdateCompanyProfileRequest req, CancellationToken ct = default);
    Task<CompanyOutcome<object>> DeleteAsync(Guid userId, Guid id, CancellationToken ct = default);
}

public class CompanyProfileService : ICompanyProfileService
{
    private readonly ApplicationDbContext _db;
    public CompanyProfileService(ApplicationDbContext db) { _db = db; }

    public async Task<CompanyOutcome<IReadOnlyList<CompanyProfileDto>>> ListAsync(Guid userId, Guid brandId, CancellationToken ct = default)
    {
        if (!await IsMember(userId, brandId, ct)) return new(false, "company.forbidden", null);

        var rows = await _db.CompanyProfiles
            .Where(c => c.BrandProfileId == brandId)
            .OrderBy(c => c.Name)
            .ToListAsync(ct);

        return new(true, null, rows.Select(ToDto).ToList());
    }

    public async Task<CompanyOutcome<CompanyProfileDto>> GetAsync(Guid userId, Guid id, CancellationToken ct = default)
    {
        var row = await _db.CompanyProfiles.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (row is null) return new(false, "company.not_found", null);
        if (!await IsMember(userId, row.BrandProfileId, ct)) return new(false, "company.forbidden", null);
        return new(true, null, ToDto(row));
    }

    public async Task<CompanyOutcome<CompanyProfileDto>> CreateAsync(Guid userId, CreateCompanyProfileRequest req, CancellationToken ct = default)
    {
        if (!await IsMember(userId, req.BrandProfileId, ct)) return new(false, "company.forbidden", null);

        if (string.IsNullOrWhiteSpace(req.Name)) return new(false, "company.name_required", null);

        if (req.CategoryId is not null && !await _db.Categories.AnyAsync(c => c.Id == req.CategoryId.Value, ct))
            return new(false, "company.category_not_found", null);

        var row = new CompanyProfile
        {
            Id = Guid.NewGuid(),
            BrandProfileId = req.BrandProfileId,
            CategoryId = req.CategoryId,
            Name = req.Name.Trim(),
            Description = req.Description?.Trim(),
            SpecialCategory = req.SpecialCategory,
            WebsiteUrl = req.WebsiteUrl?.Trim(),
            Products = req.Products ?? new(),
        };
        _db.CompanyProfiles.Add(row);
        await _db.SaveChangesAsync(ct);
        return new(true, null, ToDto(row));
    }

    public async Task<CompanyOutcome<CompanyProfileDto>> UpdateAsync(Guid userId, Guid id, UpdateCompanyProfileRequest req, CancellationToken ct = default)
    {
        var row = await _db.CompanyProfiles.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (row is null) return new(false, "company.not_found", null);
        if (!await IsMember(userId, row.BrandProfileId, ct)) return new(false, "company.forbidden", null);

        if (req.Name is not null) row.Name = req.Name.Trim();
        if (req.Description is not null) row.Description = req.Description.Trim();
        if (req.SpecialCategory is not null) row.SpecialCategory = req.SpecialCategory.Value;
        if (req.WebsiteUrl is not null) row.WebsiteUrl = req.WebsiteUrl.Trim();
        if (req.Products is not null) row.Products = req.Products;
        if (req.CategoryId is not null)
        {
            if (!await _db.Categories.AnyAsync(c => c.Id == req.CategoryId.Value, ct))
                return new(false, "company.category_not_found", null);
            row.CategoryId = req.CategoryId;
        }
        row.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return new(true, null, ToDto(row));
    }

    public async Task<CompanyOutcome<object>> DeleteAsync(Guid userId, Guid id, CancellationToken ct = default)
    {
        var row = await _db.CompanyProfiles.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (row is null) return new(false, "company.not_found", null);
        if (!await IsMember(userId, row.BrandProfileId, ct)) return new(false, "company.forbidden", null);

        // Keep campaigns that reference it but null out the FK.
        await _db.Campaigns
            .Where(c => c.CompanyProfileId == row.Id)
            .ExecuteUpdateAsync(u => u.SetProperty(x => x.CompanyProfileId, (Guid?)null), ct);

        _db.CompanyProfiles.Remove(row);
        await _db.SaveChangesAsync(ct);
        return new(true, null, new object());
    }

    private Task<bool> IsMember(Guid userId, Guid brandId, CancellationToken ct) =>
        _db.BrandProfileMembers.AnyAsync(m => m.BrandProfileId == brandId && m.UserId == userId && m.LeftAt == null, ct);

    private static CompanyProfileDto ToDto(CompanyProfile c) => new()
    {
        Id = c.Id,
        BrandProfileId = c.BrandProfileId,
        CategoryId = c.CategoryId,
        Name = c.Name,
        Description = c.Description,
        SpecialCategory = c.SpecialCategory,
        WebsiteUrl = c.WebsiteUrl,
        Products = c.Products,
        CreatedAt = c.CreatedAt,
        UpdatedAt = c.UpdatedAt,
    };
}
