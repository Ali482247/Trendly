using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Campaigns;
using Trendly.Contracts.Common;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record CampaignOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface ICampaignService
{
    Task<CampaignOutcome<CampaignDto>> CreateAsync(Guid userId, UpsertCampaignRequest req, CancellationToken ct = default);
    Task<CampaignOutcome<CampaignDto>> UpdateAsync(Guid userId, Guid campaignId, UpsertCampaignRequest req, CancellationToken ct = default);
    Task<CampaignOutcome<CampaignDto>> GetAsync(Guid userId, Guid campaignId, CancellationToken ct = default);
    Task<PageResponse<CampaignDto>> ListForBrandAsync(Guid userId, CampaignListQuery q, CancellationToken ct = default);
    Task<PageResponse<CampaignDto>> DiscoverAsync(CampaignDiscoveryQuery q, CancellationToken ct = default);
    Task<CampaignOutcome<object>> DeleteAsync(Guid userId, Guid campaignId, CancellationToken ct = default);
    Task<CampaignOutcome<CampaignDto>> PublishAsync(Guid userId, Guid campaignId, CancellationToken ct = default);
    Task<CampaignOutcome<CampaignDto>> PauseAsync(Guid userId, Guid campaignId, CancellationToken ct = default);
    Task<CampaignOutcome<CampaignDto>> ResumeAsync(Guid userId, Guid campaignId, CancellationToken ct = default);
    Task<CampaignOutcome<CampaignDto>> CancelAsync(Guid userId, Guid campaignId, CancellationToken ct = default);
    Task<CampaignOutcome<CampaignDto>> CompleteAsync(Guid userId, Guid campaignId, CancellationToken ct = default);
}

public class CampaignService : ICampaignService
{
    private readonly ApplicationDbContext _db;
    private readonly IFileStorageService _files;
    private readonly IHttpContextAccessor _http;

    public CampaignService(ApplicationDbContext db, IFileStorageService files, IHttpContextAccessor http)
    {
        _db = db; _files = files; _http = http;
    }

    public async Task<CampaignOutcome<CampaignDto>> CreateAsync(Guid userId, UpsertCampaignRequest req, CancellationToken ct = default)
    {
        if (!await IsBrandMember(userId, req.BrandProfileId, ct)) return new(false, "campaign.forbidden", null);

        if (req.CompanyProfileId is not null &&
            !await _db.CompanyProfiles.AnyAsync(c => c.Id == req.CompanyProfileId.Value && c.BrandProfileId == req.BrandProfileId, ct))
            return new(false, "campaign.company_not_found", null);

        // Mirror the FE wizard's per-step required-field validation. The FE
        // gates Save Draft + Publish on the same set, so the backend should
        // refuse anything the FE wouldn't have allowed past step 8.
        var validationError = ValidateUpsert(req);
        if (validationError is not null) return new(false, validationError, null);

        var campaign = new Campaign
        {
            Id = Guid.NewGuid(),
            BrandProfileId = req.BrandProfileId,
            CompanyProfileId = req.CompanyProfileId,
            Status = CampaignStatus.Draft,
            Visibility = req.Visibility ?? CampaignVisibility.Public,
            DefaultMaxIterations = req.DefaultMaxIterations ?? 3,
            Currency = req.Currency ?? "UZS",
        };

        ApplyUpsert(campaign, req);
        _db.Campaigns.Add(campaign);
        await ReplaceSearchNiches(campaign.Id, req.SearchNicheIds, ct);
        await ReplaceMaterials(campaign.Id, req.MaterialFileIds, ct);

        await _db.SaveChangesAsync(ct);
        return new(true, null, ToDto(await Load(campaign.Id, ct)));
    }

    public async Task<CampaignOutcome<CampaignDto>> UpdateAsync(Guid userId, Guid campaignId, UpsertCampaignRequest req, CancellationToken ct = default)
    {
        var campaign = await _db.Campaigns.FirstOrDefaultAsync(c => c.Id == campaignId, ct);
        if (campaign is null) return new(false, "campaign.not_found", null);
        if (!await IsBrandMember(userId, campaign.BrandProfileId, ct)) return new(false, "campaign.forbidden", null);

        // Validate the post-merge state, not the request alone - Update is a
        // partial PATCH so missing fields fall through to the existing values.
        var existingNiches = await _db.CampaignSearchNiches
            .Where(n => n.CampaignId == campaign.Id)
            .Select(n => n.CategoryId)
            .ToListAsync(ct);
        var merged = MergeForValidation(campaign, req, existingNiches);
        var validationError = ValidateUpsert(merged);
        if (validationError is not null) return new(false, validationError, null);

        ApplyUpsert(campaign, req);
        campaign.UpdatedAt = DateTime.UtcNow;

        await ReplaceSearchNiches(campaign.Id, req.SearchNicheIds, ct);
        await ReplaceMaterials(campaign.Id, req.MaterialFileIds, ct);

        await _db.SaveChangesAsync(ct);
        return new(true, null, ToDto(await Load(campaign.Id, ct)));
    }

    /// <summary>
    /// Mirrors <c>contract.ts</c>'s validateStep1..8 from the FE wizard so the
    /// backend rejects the same payloads the FE form would. Returns the first
    /// failed error code, or null when the payload is valid. Keep parallel
    /// with <c>trendly-frontend/src/features/campaign/api/contract.ts</c>.
    /// </summary>
    private static string? ValidateUpsert(UpsertCampaignRequest r)
    {
        // Step 1 / 2: campaign meta
        if (string.IsNullOrWhiteSpace(r.Name)) return "campaign.name_required";
        if (string.IsNullOrWhiteSpace(r.Description)) return "campaign.description_required";
        if (r.Goal is null) return "campaign.goal_required";
        if (r.Platforms is null || r.Platforms.Count == 0) return "campaign.platforms_required";
        if (r.ContentTypes is null || r.ContentTypes.Count == 0) return "campaign.content_types_required";

        // Step 3: target audience
        if (r.SearchMode is null) return "campaign.search_mode_required";
        if (r.SearchCountry is null) return "campaign.search_country_required";
        if (r.SearchLanguages is null || r.SearchLanguages.Count == 0) return "campaign.search_languages_required";
        if (r.SearchRegions is null || r.SearchRegions.Count == 0) return "campaign.search_regions_required";
        if (r.SearchNicheIds is null || r.SearchNicheIds.Count == 0) return "campaign.search_niches_required";
        if (r.SearchGender is null) return "campaign.search_gender_required";
        if (r.SearchAgeFrom is null || r.SearchAgeTo is null) return "campaign.search_age_required";
        if (r.SearchAgeFrom.Value >= r.SearchAgeTo.Value) return "campaign.search_age_invalid";

        // Step 4: brief - 3-5 talking points + draft/posting dates
        var ktp = r.KeyTalkingPoints ?? new List<string>();
        if (ktp.Count < 3 || ktp.Count > 5) return "campaign.key_talking_points_invalid";
        if (r.DraftDueDate is null) return "campaign.draft_due_date_required";
        if (r.PostingDate is null) return "campaign.posting_date_required";
        if (r.PostingDate.Value < r.DraftDueDate.Value) return "campaign.posting_before_draft";

        // Step 6: compensation depends on the model
        if (r.CampaignModel is null) return "campaign.model_required";
        switch (r.CampaignModel.Value)
        {
            case CampaignModel.Fixed:
                if (r.Budget is null or <= 0) return "campaign.budget_required";
                break;
            case CampaignModel.Performance:
                if (r.Bid is null or <= 0) return "campaign.bid_required";
                if (r.ActionType is null) return "campaign.action_type_required";
                break;
            case CampaignModel.Barter:
                if (string.IsNullOrWhiteSpace(r.BarterProduct)) return "campaign.barter_product_required";
                if (r.BarterRetailPrice is null or <= 0) return "campaign.barter_price_required";
                break;
            case CampaignModel.Hybrid:
                if (r.Budget is null or <= 0) return "campaign.budget_required";
                if (r.Bid is null or <= 0) return "campaign.bid_required";
                if (r.ActionType is null) return "campaign.action_type_required";
                break;
        }

        return null;
    }

    /// <summary>
    /// Project an existing Campaign + a partial Update request into a synthetic
    /// UpsertCampaignRequest, so <see cref="ValidateUpsert"/> can run the same
    /// checks against the post-merge state.
    /// </summary>
    private static UpsertCampaignRequest MergeForValidation(
        Campaign c,
        UpsertCampaignRequest r,
        List<Guid> existingNicheIds) => new()
        {
            BrandProfileId = c.BrandProfileId,
            Name = r.Name ?? c.Name,
            Description = r.Description ?? c.Description,
            Visibility = r.Visibility ?? c.Visibility,
            Goal = r.Goal ?? c.Goal,
            Platforms = r.Platforms ?? c.Platforms,
            ContentTypes = r.ContentTypes ?? c.ContentTypes,
            SearchMode = r.SearchMode ?? c.SearchMode,
            SearchCountry = r.SearchCountry ?? c.SearchCountry,
            SearchLanguages = r.SearchLanguages ?? c.SearchLanguages,
            SearchRegions = r.SearchRegions ?? c.SearchRegions,
            SearchGender = r.SearchGender ?? c.SearchGender,
            SearchAgeFrom = r.SearchAgeFrom ?? c.SearchAgeFrom,
            SearchAgeTo = r.SearchAgeTo ?? c.SearchAgeTo,
            SearchNicheIds = r.SearchNicheIds ?? existingNicheIds,
            KeyTalkingPoints = r.KeyTalkingPoints ?? c.KeyTalkingPoints,
            DraftDueDate = r.DraftDueDate ?? c.DraftDueDate,
            PostingDate = r.PostingDate ?? c.PostingDate,
            CampaignModel = r.CampaignModel ?? c.CampaignModel,
            Budget = r.Budget ?? c.Budget,
            Bid = r.Bid ?? c.Bid,
            ActionType = r.ActionType ?? c.ActionType,
            BarterProduct = r.BarterProduct ?? c.BarterProduct,
            BarterRetailPrice = r.BarterRetailPrice ?? c.BarterRetailPrice,
        };

    public async Task<CampaignOutcome<CampaignDto>> GetAsync(Guid userId, Guid campaignId, CancellationToken ct = default)
    {
        var campaign = await Load(campaignId, ct);
        if (campaign is null) return new(false, "campaign.not_found", null);

        var isBrandMember = await IsBrandMember(userId, campaign.BrandProfileId, ct);
        var isVisible = campaign.Visibility == CampaignVisibility.Public && campaign.Status == CampaignStatus.Active;
        if (!isBrandMember && !isVisible) return new(false, "campaign.forbidden", null);

        return new(true, null, ToDto(campaign));
    }

    public async Task<PageResponse<CampaignDto>> ListForBrandAsync(Guid userId, CampaignListQuery q, CancellationToken ct = default)
    {
        var brandIds = q.BrandProfileId is not null
            ? new[] { q.BrandProfileId.Value }
            : await _db.BrandProfileMembers.Where(m => m.UserId == userId && m.LeftAt == null).Select(m => m.BrandProfileId).ToArrayAsync(ct);

        var query = _db.Campaigns.Where(c => brandIds.Contains(c.BrandProfileId));
        if (q.Status is not null) query = query.Where(c => c.Status == q.Status.Value);

        var total = await query.LongCountAsync(ct);

        var items = await query
            .OrderByDescending(c => c.UpdatedAt)
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Include(c => c.CoverFile)
            .Include(c => c.SearchNiches)
            .Include(c => c.Materials)
            .Include(c => c.BrandProfile)
            .ToListAsync(ct);

        return new PageResponse<CampaignDto>
        {
            Page = q.Page,
            PageSize = q.PageSize,
            Total = total,
            Items = items.Select(ToDto).ToList(),
        };
    }

    public async Task<PageResponse<CampaignDto>> DiscoverAsync(CampaignDiscoveryQuery q, CancellationToken ct = default)
    {
        var query = _db.Campaigns.Where(c =>
            c.Status == CampaignStatus.Active && c.Visibility == CampaignVisibility.Public);

        if (q.Goal is not null) query = query.Where(c => c.Goal == q.Goal);
        if (!string.IsNullOrEmpty(q.Platform)) query = query.Where(c => c.Platforms.Contains(q.Platform));
        if (q.CategoryIds is not null && q.CategoryIds.Count > 0)
        {
            var categoryIds = q.CategoryIds.ToArray();
            query = query.Where(c => c.SearchNiches.Any(n => categoryIds.Contains(n.CategoryId)));
        }

        var total = await query.LongCountAsync(ct);
        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Include(c => c.CoverFile)
            .Include(c => c.SearchNiches)
            .Include(c => c.Materials)
            .Include(c => c.BrandProfile)
            .ToListAsync(ct);

        return new PageResponse<CampaignDto>
        {
            Page = q.Page,
            PageSize = q.PageSize,
            Total = total,
            Items = items.Select(ToDto).ToList(),
        };
    }

    public async Task<CampaignOutcome<object>> DeleteAsync(Guid userId, Guid campaignId, CancellationToken ct = default)
    {
        var campaign = await _db.Campaigns.FirstOrDefaultAsync(c => c.Id == campaignId, ct);
        if (campaign is null) return new(false, "campaign.not_found", null);
        if (!await IsBrandMember(userId, campaign.BrandProfileId, ct)) return new(false, "campaign.forbidden", null);
        if (campaign.Status != CampaignStatus.Draft && campaign.Status != CampaignStatus.Cancelled)
            return new(false, "campaign.not_deletable", null);

        _db.Campaigns.Remove(campaign);
        await _db.SaveChangesAsync(ct);
        return new(true, null, new object());
    }

    public async Task<CampaignOutcome<CampaignDto>> PublishAsync(Guid userId, Guid campaignId, CancellationToken ct = default)
    {
        var campaign = await _db.Campaigns.FirstOrDefaultAsync(c => c.Id == campaignId, ct);
        if (campaign is null) return new(false, "campaign.not_found", null);
        if (!await IsBrandMember(userId, campaign.BrandProfileId, ct)) return new(false, "campaign.forbidden", null);

        // Use the same validator as Create/Update so a draft can never reach
        // Active with state the wizard wouldn't have allowed.
        var existingNiches = await _db.CampaignSearchNiches
            .Where(n => n.CampaignId == campaign.Id)
            .Select(n => n.CategoryId)
            .ToListAsync(ct);
        var snapshot = MergeForValidation(campaign, new UpsertCampaignRequest { BrandProfileId = campaign.BrandProfileId }, existingNiches);
        var validationError = ValidateUpsert(snapshot);
        if (validationError is not null) return new(false, validationError, null);

        campaign.Status = CampaignStatus.Active;
        if (campaign.StartAt is null) campaign.StartAt = DateTime.UtcNow;
        campaign.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return new(true, null, ToDto(await Load(campaign.Id, ct)));
    }

    public Task<CampaignOutcome<CampaignDto>> PauseAsync(Guid userId, Guid campaignId, CancellationToken ct = default) =>
        TransitionAsync(userId, campaignId, CampaignStatus.Paused,
            c => c.Status == CampaignStatus.Active ? null : "campaign.bad_transition", ct);

    public Task<CampaignOutcome<CampaignDto>> ResumeAsync(Guid userId, Guid campaignId, CancellationToken ct = default) =>
        TransitionAsync(userId, campaignId, CampaignStatus.Active,
            c => c.Status == CampaignStatus.Paused ? null : "campaign.bad_transition", ct);

    public Task<CampaignOutcome<CampaignDto>> CancelAsync(Guid userId, Guid campaignId, CancellationToken ct = default) =>
        TransitionAsync(userId, campaignId, CampaignStatus.Cancelled,
            c => c.Status == CampaignStatus.Completed ? "campaign.bad_transition" : null, ct);

    public Task<CampaignOutcome<CampaignDto>> CompleteAsync(Guid userId, Guid campaignId, CancellationToken ct = default) =>
        TransitionAsync(userId, campaignId, CampaignStatus.Completed,
            c => c.Status == CampaignStatus.Active || c.Status == CampaignStatus.Paused ? null : "campaign.bad_transition", ct);

    // -------------------- helpers --------------------

    private async Task<CampaignOutcome<CampaignDto>> TransitionAsync(Guid userId, Guid campaignId, CampaignStatus target, Func<Campaign, string?> guard, CancellationToken ct)
    {
        var campaign = await _db.Campaigns.FirstOrDefaultAsync(c => c.Id == campaignId, ct);
        if (campaign is null) return new(false, "campaign.not_found", null);
        if (!await IsBrandMember(userId, campaign.BrandProfileId, ct)) return new(false, "campaign.forbidden", null);

        var err = guard(campaign);
        if (err is not null) return new(false, err, null);

        campaign.Status = target;
        if (target == CampaignStatus.Active && campaign.StartAt is null) campaign.StartAt = DateTime.UtcNow;
        if (target == CampaignStatus.Completed && campaign.EndAt is null) campaign.EndAt = DateTime.UtcNow;
        campaign.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return new(true, null, ToDto(await Load(campaign.Id, ct)));
    }

    private Task<bool> IsBrandMember(Guid userId, Guid brandId, CancellationToken ct) =>
        _db.BrandProfileMembers.AnyAsync(m => m.BrandProfileId == brandId && m.UserId == userId && m.LeftAt == null, ct);

    private async Task<Campaign?> Load(Guid id, CancellationToken ct) =>
        await _db.Campaigns
            .Include(c => c.CoverFile)
            .Include(c => c.SearchNiches)
            .Include(c => c.Materials)
            .Include(c => c.BrandProfile)
            .FirstOrDefaultAsync(c => c.Id == id, ct);

    private static void ApplyUpsert(Campaign c, UpsertCampaignRequest r)
    {
        if (r.CompanyProfileId is not null) c.CompanyProfileId = r.CompanyProfileId;
        if (r.CoverFileId is not null) c.CoverFileId = r.CoverFileId;
        if (r.Name is not null) c.Name = r.Name;
        if (r.Description is not null) c.Description = r.Description;
        if (r.Visibility is not null) c.Visibility = r.Visibility.Value;

        if (r.Goal is not null) c.Goal = r.Goal;
        if (r.Platforms is not null) c.Platforms = r.Platforms;
        if (r.ContentTypes is not null) c.ContentTypes = r.ContentTypes;

        if (r.SearchMode is not null) c.SearchMode = r.SearchMode;
        if (r.SearchCountry is not null) c.SearchCountry = r.SearchCountry;
        if (r.SearchLanguages is not null) c.SearchLanguages = r.SearchLanguages;
        if (r.SearchRegions is not null) c.SearchRegions = r.SearchRegions;
        if (r.SearchGender is not null) c.SearchGender = r.SearchGender;
        if (r.SearchAgeFrom is not null) c.SearchAgeFrom = r.SearchAgeFrom;
        if (r.SearchAgeTo is not null) c.SearchAgeTo = r.SearchAgeTo;
        if (r.SearchProfession is not null) c.SearchProfession = r.SearchProfession;
        if (r.SearchEngagementRate is not null) c.SearchEngagementRate = r.SearchEngagementRate;
        if (r.SearchRating is not null) c.SearchRating = r.SearchRating;

        if (r.KeyTalkingPoints is not null) c.KeyTalkingPoints = r.KeyTalkingPoints;
        if (r.AdditionalInstructions is not null) c.AdditionalInstructions = r.AdditionalInstructions;
        if (r.PlatformInstructions is not null) c.PlatformInstructions = r.PlatformInstructions;
        if (r.DoList is not null) c.DoList = r.DoList;
        if (r.DontList is not null) c.DontList = r.DontList;

        if (r.ToneOfVoice is not null) c.ToneOfVoice = r.ToneOfVoice;
        if (r.VisualsDoList is not null) c.VisualsDoList = r.VisualsDoList;
        if (r.VisualsDontList is not null) c.VisualsDontList = r.VisualsDontList;
        if (r.ColorPalette is not null) c.ColorPalette = r.ColorPalette;
        if (r.BrandGuideMood is not null) c.BrandGuideMood = r.BrandGuideMood;
        if (r.ExtraNotes is not null) c.ExtraNotes = r.ExtraNotes;

        if (r.CampaignModel is not null) c.CampaignModel = r.CampaignModel;
        if (r.Budget is not null) c.Budget = r.Budget;
        if (r.Currency is not null) c.Currency = r.Currency;
        if (r.Bid is not null) c.Bid = r.Bid;
        if (r.ActionType is not null) c.ActionType = r.ActionType;
        if (r.BarterProduct is not null) c.BarterProduct = r.BarterProduct;
        if (r.BarterRetailPrice is not null) c.BarterRetailPrice = r.BarterRetailPrice;
        if (r.PaymentAfterPublication is not null) c.PaymentAfterPublication = r.PaymentAfterPublication.Value;

        if (r.Summary is not null) c.Summary = r.Summary;
        if (r.KpiType is not null) c.KpiType = r.KpiType;
        if (r.KpiTargetValue is not null) c.KpiTargetValue = r.KpiTargetValue;
        if (r.KpiActions is not null) c.KpiActions = r.KpiActions;
        if (r.InvoiceText is not null) c.InvoiceText = r.InvoiceText;

        if (r.DefaultMaxIterations is not null) c.DefaultMaxIterations = r.DefaultMaxIterations.Value;
        if (r.DraftDueDate is not null) c.DraftDueDate = r.DraftDueDate;
        if (r.PostingDate is not null) c.PostingDate = r.PostingDate;
        if (r.StartAt is not null) c.StartAt = r.StartAt;
        if (r.EndAt is not null) c.EndAt = r.EndAt;
    }

    private async Task ReplaceSearchNiches(Guid campaignId, List<Guid>? niches, CancellationToken ct)
    {
        if (niches is null) return;
        await _db.CampaignSearchNiches.Where(n => n.CampaignId == campaignId).ExecuteDeleteAsync(ct);
        foreach (var id in niches.Distinct())
            _db.CampaignSearchNiches.Add(new CampaignSearchNiche { CampaignId = campaignId, CategoryId = id });
    }

    private async Task ReplaceMaterials(Guid campaignId, List<Guid>? fileIds, CancellationToken ct)
    {
        if (fileIds is null) return;
        await _db.CampaignMaterials.Where(n => n.CampaignId == campaignId).ExecuteDeleteAsync(ct);
        foreach (var id in fileIds.Distinct())
            _db.CampaignMaterials.Add(new CampaignMaterial { Id = Guid.NewGuid(), CampaignId = campaignId, FileId = id });
    }

    private CampaignDto ToDto(Campaign? c)
    {
        if (c is null) return new CampaignDto();
        return new CampaignDto
        {
            Id = c.Id,
            BrandProfileId = c.BrandProfileId,
            BrandName = c.BrandProfile?.BrandName,
            CompanyProfileId = c.CompanyProfileId,
            CoverFileId = c.CoverFileId,
            CoverUrl = c.CoverFile is null ? null : BuildUrl(c.CoverFile),
            Name = c.Name,
            Description = c.Description,
            Status = c.Status,
            Visibility = c.Visibility,
            Goal = c.Goal,
            Platforms = c.Platforms,
            ContentTypes = c.ContentTypes,
            SearchMode = c.SearchMode,
            SearchCountry = c.SearchCountry,
            SearchLanguages = c.SearchLanguages,
            SearchRegions = c.SearchRegions,
            SearchGender = c.SearchGender,
            SearchAgeFrom = c.SearchAgeFrom,
            SearchAgeTo = c.SearchAgeTo,
            SearchProfession = c.SearchProfession,
            SearchEngagementRate = c.SearchEngagementRate,
            SearchRating = c.SearchRating,
            SearchNicheIds = c.SearchNiches.Select(n => n.CategoryId).ToList(),
            KeyTalkingPoints = c.KeyTalkingPoints,
            AdditionalInstructions = c.AdditionalInstructions,
            PlatformInstructions = c.PlatformInstructions,
            DoList = c.DoList,
            DontList = c.DontList,
            MaterialFileIds = c.Materials.Select(m => m.FileId).ToList(),
            ToneOfVoice = c.ToneOfVoice,
            VisualsDoList = c.VisualsDoList,
            VisualsDontList = c.VisualsDontList,
            ColorPalette = c.ColorPalette,
            BrandGuideMood = c.BrandGuideMood,
            ExtraNotes = c.ExtraNotes,
            CampaignModel = c.CampaignModel,
            Budget = c.Budget,
            Currency = c.Currency,
            Bid = c.Bid,
            ActionType = c.ActionType,
            BarterProduct = c.BarterProduct,
            BarterRetailPrice = c.BarterRetailPrice,
            PaymentAfterPublication = c.PaymentAfterPublication,
            Summary = c.Summary,
            KpiType = c.KpiType,
            KpiTargetValue = c.KpiTargetValue,
            KpiActions = c.KpiActions,
            InvoiceText = c.InvoiceText,
            DefaultMaxIterations = c.DefaultMaxIterations,
            DraftDueDate = c.DraftDueDate,
            PostingDate = c.PostingDate,
            StartAt = c.StartAt,
            EndAt = c.EndAt,
            CreatedAt = c.CreatedAt,
            UpdatedAt = c.UpdatedAt,
        };
    }

    private string BuildUrl(Models.File f)
    {
        var request = _http.HttpContext?.Request;
        return request is null ? $"/api/v1/files/{f.Id}" : _files.BuildPublicUrl(request, f);
    }
}
