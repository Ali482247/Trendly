using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Influencers;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record FolderOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IInfluencerFolderService
{
    Task<FolderOutcome<IReadOnlyList<InfluencerFolderDto>>> ListAsync(Guid userId, Guid brandProfileId, CancellationToken ct = default);
    Task<FolderOutcome<InfluencerFolderDto>> CreateAsync(Guid userId, Guid brandProfileId, CreateInfluencerFolderRequest req, CancellationToken ct = default);
    Task<FolderOutcome<InfluencerFolderDto>> RenameAsync(Guid userId, Guid folderId, RenameInfluencerFolderRequest req, CancellationToken ct = default);
    Task<FolderOutcome<object>> DeleteAsync(Guid userId, Guid folderId, CancellationToken ct = default);

    Task<FolderOutcome<IReadOnlyList<InfluencerFolderItemDto>>> ListItemsAsync(Guid userId, Guid brandProfileId, Guid? folderId, CancellationToken ct = default);
    Task<FolderOutcome<InfluencerFolderItemDto>> AddItemAsync(Guid userId, Guid folderId, AddFolderItemRequest req, CancellationToken ct = default);
    Task<FolderOutcome<object>> RemoveItemAsync(Guid userId, Guid folderId, Guid influencerProfileId, CancellationToken ct = default);
    Task<FolderOutcome<IReadOnlyList<InfluencerFolderItemDto>>> SetItemsAsync(Guid userId, Guid folderId, SetFolderItemsRequest req, CancellationToken ct = default);
}

public class InfluencerFolderService : IInfluencerFolderService
{
    private static readonly SemaphoreSlim DevelopmentMockRosterLock = new(1, 1);

    private readonly ApplicationDbContext _db;
    private readonly IInfluencerService _influencers;
    private readonly IWebHostEnvironment _env;

    public InfluencerFolderService(
        ApplicationDbContext db,
        IInfluencerService influencers,
        IWebHostEnvironment env)
    {
        _db = db;
        _influencers = influencers;
        _env = env;
    }

    public async Task<FolderOutcome<IReadOnlyList<InfluencerFolderDto>>> ListAsync(Guid userId, Guid brandProfileId, CancellationToken ct = default)
    {
        if (!await IsMember(userId, brandProfileId, ct)) return new(false, "folder.forbidden", null);

        await EnsureDevelopmentMockRosterAsync(userId, brandProfileId, ct);

        var rows = await _db.InfluencerFolders
            .Where(f => f.BrandProfileId == brandProfileId)
            .OrderBy(f => f.Name)
            .Select(f => new InfluencerFolderDto
            {
                Id = f.Id,
                BrandProfileId = f.BrandProfileId,
                Name = f.Name,
                InfluencerCount = f.Items.Count,
                CreatedAt = f.CreatedAt,
                UpdatedAt = f.UpdatedAt,
            })
            .ToListAsync(ct);

        return new(true, null, rows);
    }

    public async Task<FolderOutcome<InfluencerFolderDto>> CreateAsync(Guid userId, Guid brandProfileId, CreateInfluencerFolderRequest req, CancellationToken ct = default)
    {
        if (!await IsMember(userId, brandProfileId, ct)) return new(false, "folder.forbidden", null);

        var name = req.Name.Trim();
        if (name.Length == 0) return new(false, "folder.name_required", null);

        var nameTaken = await _db.InfluencerFolders.AnyAsync(
            f => f.BrandProfileId == brandProfileId && f.Name.ToLower() == name.ToLower(), ct);
        if (nameTaken) return new(false, "folder.name_taken", null);

        var row = new InfluencerFolder
        {
            Id = Guid.NewGuid(),
            BrandProfileId = brandProfileId,
            Name = name,
            CreatedByUserId = userId,
        };
        _db.InfluencerFolders.Add(row);
        await _db.SaveChangesAsync(ct);

        return new(true, null, new InfluencerFolderDto
        {
            Id = row.Id,
            BrandProfileId = row.BrandProfileId,
            Name = row.Name,
            InfluencerCount = 0,
            CreatedAt = row.CreatedAt,
            UpdatedAt = row.UpdatedAt,
        });
    }

    public async Task<FolderOutcome<InfluencerFolderDto>> RenameAsync(Guid userId, Guid folderId, RenameInfluencerFolderRequest req, CancellationToken ct = default)
    {
        var row = await _db.InfluencerFolders.FirstOrDefaultAsync(f => f.Id == folderId, ct);
        if (row is null) return new(false, "folder.not_found", null);
        if (!await IsMember(userId, row.BrandProfileId, ct)) return new(false, "folder.forbidden", null);

        var name = req.Name.Trim();
        if (name.Length == 0) return new(false, "folder.name_required", null);

        var nameTaken = await _db.InfluencerFolders.AnyAsync(
            f => f.BrandProfileId == row.BrandProfileId && f.Id != row.Id && f.Name.ToLower() == name.ToLower(), ct);
        if (nameTaken) return new(false, "folder.name_taken", null);

        row.Name = name;
        row.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        var count = await _db.InfluencerFolderItems.CountAsync(i => i.FolderId == row.Id, ct);
        return new(true, null, new InfluencerFolderDto
        {
            Id = row.Id,
            BrandProfileId = row.BrandProfileId,
            Name = row.Name,
            InfluencerCount = count,
            CreatedAt = row.CreatedAt,
            UpdatedAt = row.UpdatedAt,
        });
    }

    public async Task<FolderOutcome<object>> DeleteAsync(Guid userId, Guid folderId, CancellationToken ct = default)
    {
        var row = await _db.InfluencerFolders.FirstOrDefaultAsync(f => f.Id == folderId, ct);
        if (row is null) return new(false, "folder.not_found", null);
        if (!await IsMember(userId, row.BrandProfileId, ct)) return new(false, "folder.forbidden", null);

        _db.InfluencerFolders.Remove(row);
        await _db.SaveChangesAsync(ct);
        return new(true, null, new object());
    }

    public async Task<FolderOutcome<IReadOnlyList<InfluencerFolderItemDto>>> ListItemsAsync(Guid userId, Guid brandProfileId, Guid? folderId, CancellationToken ct = default)
    {
        if (!await IsMember(userId, brandProfileId, ct)) return new(false, "folder.forbidden", null);

        await EnsureDevelopmentMockRosterAsync(userId, brandProfileId, ct);

        IQueryable<InfluencerFolderItem> q = _db.InfluencerFolderItems
            .Where(i => i.Folder!.BrandProfileId == brandProfileId);

        if (folderId is not null)
        {
            // Validate the folder belongs to the same brand to avoid cross-brand leak.
            var folderExists = await _db.InfluencerFolders.AnyAsync(
                f => f.Id == folderId && f.BrandProfileId == brandProfileId, ct);
            if (!folderExists) return new(false, "folder.not_found", null);
            q = q.Where(i => i.FolderId == folderId);
        }

        var rows = await q
            .OrderByDescending(i => i.AddedAt)
            .Select(i => new
            {
                i.Id,
                i.FolderId,
                i.InfluencerProfileId,
                i.Note,
                i.AddedAt,
            })
            .ToListAsync(ct);

        var items = new List<InfluencerFolderItemDto>(rows.Count);
        foreach (var row in rows)
        {
            var inf = await _influencers.GetAsync(row.InfluencerProfileId, ct);
            if (!inf.Success || inf.Value is null) continue;
            items.Add(new InfluencerFolderItemDto
            {
                Id = row.Id,
                FolderId = row.FolderId,
                InfluencerProfileId = row.InfluencerProfileId,
                Note = row.Note,
                AddedAt = row.AddedAt,
                Influencer = inf.Value,
            });
        }
        return new(true, null, items);
    }

    public async Task<FolderOutcome<InfluencerFolderItemDto>> AddItemAsync(Guid userId, Guid folderId, AddFolderItemRequest req, CancellationToken ct = default)
    {
        var folder = await _db.InfluencerFolders.FirstOrDefaultAsync(f => f.Id == folderId, ct);
        if (folder is null) return new(false, "folder.not_found", null);
        if (!await IsMember(userId, folder.BrandProfileId, ct)) return new(false, "folder.forbidden", null);

        var influencerExists = await _db.InfluencerProfiles.AnyAsync(p => p.Id == req.InfluencerProfileId, ct);
        if (!influencerExists) return new(false, "influencer.not_found", null);

        var existing = await _db.InfluencerFolderItems.FirstOrDefaultAsync(
            i => i.FolderId == folderId && i.InfluencerProfileId == req.InfluencerProfileId, ct);
        if (existing is not null)
        {
            if (req.Note is not null) existing.Note = req.Note;
            await _db.SaveChangesAsync(ct);
        }
        else
        {
            existing = new InfluencerFolderItem
            {
                Id = Guid.NewGuid(),
                FolderId = folderId,
                InfluencerProfileId = req.InfluencerProfileId,
                Note = req.Note,
            };
            _db.InfluencerFolderItems.Add(existing);
            folder.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync(ct);
        }

        var inf = await _influencers.GetAsync(req.InfluencerProfileId, ct);
        return new(true, null, new InfluencerFolderItemDto
        {
            Id = existing.Id,
            FolderId = existing.FolderId,
            InfluencerProfileId = existing.InfluencerProfileId,
            Note = existing.Note,
            AddedAt = existing.AddedAt,
            Influencer = inf.Value ?? new(),
        });
    }

    public async Task<FolderOutcome<object>> RemoveItemAsync(Guid userId, Guid folderId, Guid influencerProfileId, CancellationToken ct = default)
    {
        var folder = await _db.InfluencerFolders.FirstOrDefaultAsync(f => f.Id == folderId, ct);
        if (folder is null) return new(false, "folder.not_found", null);
        if (!await IsMember(userId, folder.BrandProfileId, ct)) return new(false, "folder.forbidden", null);

        await _db.InfluencerFolderItems
            .Where(i => i.FolderId == folderId && i.InfluencerProfileId == influencerProfileId)
            .ExecuteDeleteAsync(ct);

        folder.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return new(true, null, new object());
    }

    public async Task<FolderOutcome<IReadOnlyList<InfluencerFolderItemDto>>> SetItemsAsync(Guid userId, Guid folderId, SetFolderItemsRequest req, CancellationToken ct = default)
    {
        var folder = await _db.InfluencerFolders.FirstOrDefaultAsync(f => f.Id == folderId, ct);
        if (folder is null) return new(false, "folder.not_found", null);
        if (!await IsMember(userId, folder.BrandProfileId, ct)) return new(false, "folder.forbidden", null);

        var desired = req.InfluencerProfileIds.Distinct().ToHashSet();
        if (desired.Count > 0)
        {
            var validIds = await _db.InfluencerProfiles
                .Where(p => desired.Contains(p.Id))
                .Select(p => p.Id)
                .ToListAsync(ct);
            desired = validIds.ToHashSet();
        }

        var current = await _db.InfluencerFolderItems
            .Where(i => i.FolderId == folderId)
            .ToListAsync(ct);

        // Drop those no longer present
        var toRemove = current.Where(i => !desired.Contains(i.InfluencerProfileId)).ToList();
        if (toRemove.Count > 0) _db.InfluencerFolderItems.RemoveRange(toRemove);

        // Add the new ones
        var existingIds = current.Select(c => c.InfluencerProfileId).ToHashSet();
        foreach (var id in desired.Where(id => !existingIds.Contains(id)))
        {
            _db.InfluencerFolderItems.Add(new InfluencerFolderItem
            {
                Id = Guid.NewGuid(),
                FolderId = folderId,
                InfluencerProfileId = id,
            });
        }

        folder.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        var listed = await ListItemsAsync(userId, folder.BrandProfileId, folderId, ct);
        return listed;
    }

    private Task<bool> IsMember(Guid userId, Guid brandId, CancellationToken ct) =>
        _db.BrandProfileMembers.AnyAsync(m => m.BrandProfileId == brandId && m.UserId == userId && m.LeftAt == null, ct);

    private async Task EnsureDevelopmentMockRosterAsync(Guid userId, Guid brandProfileId, CancellationToken ct)
    {
        if (!_env.IsDevelopment()) return;

        await DevelopmentMockRosterLock.WaitAsync(ct);
        try
        {
            var hasAnySavedInfluencer = await _db.InfluencerFolderItems
                .AnyAsync(i => i.Folder != null && i.Folder.BrandProfileId == brandProfileId, ct);
            if (hasAnySavedInfluencer) return;

            var folder = await _db.InfluencerFolders
                .FirstOrDefaultAsync(f => f.BrandProfileId == brandProfileId && f.Name == "Mock influencers", ct);
            if (folder is null)
            {
                folder = new InfluencerFolder
                {
                    Id = Guid.NewGuid(),
                    BrandProfileId = brandProfileId,
                    Name = "Mock influencers",
                    CreatedByUserId = userId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow,
                };
                _db.InfluencerFolders.Add(folder);
            }

            foreach (var mock in DevelopmentMockInfluencers)
            {
                var profile = await _db.InfluencerProfiles
                    .FirstOrDefaultAsync(p => p.Id == mock.ProfileId, ct);
                if (profile is null)
                {
                    profile = new InfluencerProfile
                    {
                        Id = mock.ProfileId,
                        FullName = mock.FullName,
                        Bio = mock.Bio,
                        Gender = mock.Gender,
                        Country = Country.Uzbekistan,
                        City = mock.City,
                        Languages = ["uz", "ru", "en"],
                        Source = InfluencerSource.Discovered,
                        DateOfBirth = mock.DateOfBirth,
                        CreatedAt = DateTime.UtcNow.AddDays(-mock.AgeInPlatformDays),
                        UpdatedAt = DateTime.UtcNow,
                    };
                    _db.InfluencerProfiles.Add(profile);
                }

                var account = await _db.SocialAccounts
                    .FirstOrDefaultAsync(a => a.Id == mock.AccountId, ct);
                if (account is null)
                {
                    account = new SocialAccount
                    {
                        Id = mock.AccountId,
                        InfluencerProfileId = mock.ProfileId,
                        Provider = SocialProvider.Instagram,
                        ExternalId = $"mock-my-influencer-{mock.Handle}",
                        Handle = mock.Handle,
                        IsPrimary = true,
                        LastSyncedAt = DateTime.UtcNow,
                        CreatedAt = DateTime.UtcNow.AddDays(-mock.AgeInPlatformDays),
                        UpdatedAt = DateTime.UtcNow,
                    };
                    _db.SocialAccounts.Add(account);
                }

                var stats = await _db.SocialAccountStats
                    .FirstOrDefaultAsync(s => s.Id == mock.StatsId, ct);
                if (stats is null)
                {
                    _db.SocialAccountStats.Add(new SocialAccountStats
                    {
                        Id = mock.StatsId,
                        SocialAccountId = mock.AccountId,
                        FollowerCount = mock.Followers,
                        FollowingCount = mock.Following,
                        PostCount = mock.Posts,
                        AverageLikes = mock.AverageLikes,
                        AverageComments = mock.AverageComments,
                        AverageViews = mock.AverageViews,
                        EngagementRate = mock.EngagementRate,
                        LastSyncedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow,
                    });
                }

                if (!await _db.InfluencerCategories.AnyAsync(
                        c => c.InfluencerProfileId == mock.ProfileId && c.CategoryId == mock.CategoryId, ct))
                {
                    _db.InfluencerCategories.Add(new InfluencerCategory
                    {
                        InfluencerProfileId = mock.ProfileId,
                        CategoryId = mock.CategoryId,
                    });
                }

                if (!await _db.InfluencerFolderItems.AnyAsync(
                        i => i.FolderId == folder.Id && i.InfluencerProfileId == mock.ProfileId, ct))
                {
                    _db.InfluencerFolderItems.Add(new InfluencerFolderItem
                    {
                        Id = Guid.NewGuid(),
                        FolderId = folder.Id,
                        InfluencerProfileId = mock.ProfileId,
                        Note = "Development mock influencer",
                        AddedAt = DateTime.UtcNow.AddDays(-mock.AddedDaysAgo),
                    });
                }
            }

            folder.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync(ct);
        }
        finally
        {
            DevelopmentMockRosterLock.Release();
        }
    }

    private sealed record DevelopmentMockInfluencer(
        Guid ProfileId,
        Guid AccountId,
        Guid StatsId,
        Guid CategoryId,
        string FullName,
        string Handle,
        string Bio,
        Gender Gender,
        Region City,
        DateOnly DateOfBirth,
        long Followers,
        long Following,
        long Posts,
        long AverageLikes,
        long AverageComments,
        long AverageViews,
        decimal EngagementRate,
        int AgeInPlatformDays,
        int AddedDaysAgo);

    private static readonly DevelopmentMockInfluencer[] DevelopmentMockInfluencers =
    [
        new(
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1001"),
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1101"),
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1201"),
            Guid.Parse("33333333-3333-3333-3333-333333333333"),
            "Mariya Style",
            "mariya_style",
            "Fashion and beauty creator focused on reels, stories, and product launches.",
            Gender.Female,
            Region.TashkentCity,
            new DateOnly(1998, 4, 12),
            125_400,
            760,
            432,
            8_450,
            320,
            78_000,
            0.0699m,
            820,
            3),
        new(
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1002"),
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1102"),
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1202"),
            Guid.Parse("11111111-1111-1111-1111-111111111111"),
            "Aziz Vlogs",
            "aziz_vlogs",
            "Lifestyle storyteller with strong city, food, and family audience.",
            Gender.Male,
            Region.Samarkand,
            new DateOnly(1995, 9, 3),
            238_900,
            1_120,
            690,
            13_200,
            610,
            121_000,
            0.0578m,
            970,
            6),
        new(
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1003"),
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1103"),
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1203"),
            Guid.Parse("77777777-7777-7777-7777-777777777777"),
            "Nodira Fit",
            "nodira_fit",
            "Fitness creator for wellness, sportswear, and healthy food campaigns.",
            Gender.Female,
            Region.Fergana,
            new DateOnly(1997, 1, 27),
            89_700,
            540,
            308,
            5_280,
            190,
            52_000,
            0.0610m,
            650,
            9),
        new(
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1004"),
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1104"),
            Guid.Parse("5a8b8f4d-31f5-4d7c-a4e2-2c4f6a1c1204"),
            Guid.Parse("55555555-5555-5555-5555-555555555555"),
            "Timur Tech",
            "timur_tech",
            "Tech reviewer covering apps, gadgets, fintech, and creator tools.",
            Gender.Male,
            Region.TashkentCity,
            new DateOnly(1993, 11, 18),
            164_200,
            830,
            512,
            9_900,
            440,
            88_500,
            0.0630m,
            1_100,
            12),
    ];
}
