using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Collaboration;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record IterationOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IIterationService
{
    Task<IterationOutcome<IterationDto>> StartNextAsync(Guid userId, Guid applicationId, CancellationToken ct = default);
    Task<IterationOutcome<IterationDto>> SubmitAsync(Guid userId, Guid iterationId, SubmitIterationRequest req, CancellationToken ct = default);
    Task<IterationOutcome<IterationDto>> ApproveAsync(Guid userId, Guid iterationId, ReviewIterationRequest req, CancellationToken ct = default);
    Task<IterationOutcome<IterationDto>> RequestRevisionAsync(Guid userId, Guid iterationId, ReviewIterationRequest req, CancellationToken ct = default);
    Task<IterationOutcome<IterationDto>> RejectAsync(Guid userId, Guid iterationId, ReviewIterationRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<IterationDto>> ListForApplicationAsync(Guid userId, Guid applicationId, CancellationToken ct = default);
    Task<IterationOutcome<IterationDto>> GetAsync(Guid userId, Guid iterationId, CancellationToken ct = default);

    Task<IterationOutcome<ContentDto>> AddContentAsync(Guid userId, Guid iterationId, UpsertContentRequest req, CancellationToken ct = default);
    Task<IterationOutcome<object>> RemoveContentAsync(Guid userId, Guid contentId, CancellationToken ct = default);
}

public class IterationService : IIterationService
{
    private readonly ApplicationDbContext _db;
    private readonly IFileStorageService _files;
    private readonly IHttpContextAccessor _http;

    public IterationService(ApplicationDbContext db, IFileStorageService files, IHttpContextAccessor http)
    {
        _db = db; _files = files; _http = http;
    }

    public async Task<IterationOutcome<IterationDto>> StartNextAsync(Guid userId, Guid applicationId, CancellationToken ct = default)
    {
        var (app, side) = await LoadApp(userId, applicationId, ct);
        if (app is null) return new(false, "iteration.not_found", null);
        if (side == Side.Outsider) return new(false, "iteration.forbidden", null);
        if (app.Status != ApplicationStatus.Accepted) return new(false, "iteration.app_not_accepted", null);

        var lastRound = await _db.Iterations.Where(i => i.ApplicationId == app.Id).MaxAsync(i => (int?)i.Round, ct) ?? 0;
        if (lastRound >= app.MaxIterations) return new(false, "iteration.max_reached", null);

        var row = new Iteration
        {
            Id = Guid.NewGuid(),
            ApplicationId = app.Id,
            Round = lastRound + 1,
            Status = IterationStatus.Draft,
        };
        _db.Iterations.Add(row);
        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(row.Id, ct));
    }

    public async Task<IterationOutcome<IterationDto>> SubmitAsync(Guid userId, Guid iterationId, SubmitIterationRequest req, CancellationToken ct = default)
    {
        var (i, side) = await LoadIter(userId, iterationId, ct);
        if (i is null) return new(false, "iteration.not_found", null);
        if (side != Side.Influencer) return new(false, "iteration.forbidden", null);
        if (i.Status != IterationStatus.Draft && i.Status != IterationStatus.RevisionRequested)
            return new(false, "iteration.bad_transition", null);

        i.SubmissionNote = req.SubmissionNote ?? i.SubmissionNote;
        i.Status = IterationStatus.Submitted;
        i.SubmittedAt = DateTime.UtcNow;
        i.UpdatedAt = DateTime.UtcNow;

        if (req.FileIds is not null)
        {
            await _db.Contents.Where(c => c.IterationId == i.Id).ExecuteDeleteAsync(ct);
            foreach (var fid in req.FileIds.Distinct())
            {
                _db.Contents.Add(new Content { Id = Guid.NewGuid(), IterationId = i.Id, FileId = fid });
            }
        }

        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(i.Id, ct));
    }

    public Task<IterationOutcome<IterationDto>> ApproveAsync(Guid userId, Guid id, ReviewIterationRequest req, CancellationToken ct = default) =>
        Review(userId, id, req, i =>
        {
            i.Status = IterationStatus.Approved;
            i.RespondedAt = DateTime.UtcNow;
            return null;
        }, ct);

    public Task<IterationOutcome<IterationDto>> RequestRevisionAsync(Guid userId, Guid id, ReviewIterationRequest req, CancellationToken ct = default) =>
        Review(userId, id, req, i =>
        {
            i.Status = IterationStatus.RevisionRequested;
            i.RespondedAt = DateTime.UtcNow;
            return null;
        }, ct);

    public Task<IterationOutcome<IterationDto>> RejectAsync(Guid userId, Guid id, ReviewIterationRequest req, CancellationToken ct = default) =>
        Review(userId, id, req, i =>
        {
            i.Status = IterationStatus.Rejected;
            i.RespondedAt = DateTime.UtcNow;
            return null;
        }, ct);

    public async Task<IReadOnlyList<IterationDto>> ListForApplicationAsync(Guid userId, Guid applicationId, CancellationToken ct = default)
    {
        var (app, side) = await LoadApp(userId, applicationId, ct);
        if (app is null || side == Side.Outsider) return Array.Empty<IterationDto>();
        var ids = await _db.Iterations.Where(i => i.ApplicationId == applicationId).OrderBy(i => i.Round).Select(i => i.Id).ToListAsync(ct);
        var dtos = new List<IterationDto>();
        foreach (var id in ids) dtos.Add(await LoadDto(id, ct));
        return dtos;
    }

    public async Task<IterationOutcome<IterationDto>> GetAsync(Guid userId, Guid id, CancellationToken ct = default)
    {
        var (i, side) = await LoadIter(userId, id, ct);
        if (i is null) return new(false, "iteration.not_found", null);
        if (side == Side.Outsider) return new(false, "iteration.forbidden", null);
        return new(true, null, await LoadDto(id, ct));
    }

    public async Task<IterationOutcome<ContentDto>> AddContentAsync(Guid userId, Guid iterationId, UpsertContentRequest req, CancellationToken ct = default)
    {
        var (i, side) = await LoadIter(userId, iterationId, ct);
        if (i is null) return new(false, "iteration.not_found", null);
        if (side != Side.Influencer) return new(false, "iteration.forbidden", null);

        var file = await _db.Files.FirstOrDefaultAsync(f => f.Id == req.FileId, ct);
        if (file is null) return new(false, "content.file_not_found", null);

        var row = new Content
        {
            Id = Guid.NewGuid(),
            IterationId = iterationId,
            FileId = req.FileId,
            Caption = req.Caption,
            PublishedUrl = req.PublishedUrl,
        };
        _db.Contents.Add(row);
        await _db.SaveChangesAsync(ct);
        return new(true, null, MapContent(row, file));
    }

    public async Task<IterationOutcome<object>> RemoveContentAsync(Guid userId, Guid contentId, CancellationToken ct = default)
    {
        var content = await _db.Contents.Include(c => c.Iteration).FirstOrDefaultAsync(c => c.Id == contentId, ct);
        if (content is null) return new(false, "content.not_found", null);
        var (_, side) = await LoadIter(userId, content.IterationId, ct);
        if (side != Side.Influencer) return new(false, "iteration.forbidden", null);
        _db.Contents.Remove(content);
        await _db.SaveChangesAsync(ct);
        return new(true, null, new object());
    }

    // -------------------- helpers --------------------

    private enum Side { Brand, Influencer, Outsider }

    private async Task<(Models.Application?, Side)> LoadApp(Guid userId, Guid applicationId, CancellationToken ct)
    {
        var a = await _db.Applications
            .Include(x => x.Campaign)
            .Include(x => x.InfluencerProfile)
            .FirstOrDefaultAsync(x => x.Id == applicationId, ct);
        if (a is null) return (null, Side.Outsider);

        if (a.InfluencerProfile?.UserId == userId) return (a, Side.Influencer);
        var isBrand = await _db.BrandProfileMembers.AnyAsync(m => m.BrandProfileId == a.Campaign.BrandProfileId && m.UserId == userId && m.LeftAt == null, ct);
        return (a, isBrand ? Side.Brand : Side.Outsider);
    }

    private async Task<(Iteration?, Side)> LoadIter(Guid userId, Guid iterationId, CancellationToken ct)
    {
        var i = await _db.Iterations.FirstOrDefaultAsync(x => x.Id == iterationId, ct);
        if (i is null) return (null, Side.Outsider);
        var (_, side) = await LoadApp(userId, i.ApplicationId, ct);
        return (i, side);
    }

    private async Task<IterationOutcome<IterationDto>> Review(Guid userId, Guid iterationId, ReviewIterationRequest req, Func<Iteration, string?> apply, CancellationToken ct)
    {
        var (i, side) = await LoadIter(userId, iterationId, ct);
        if (i is null) return new(false, "iteration.not_found", null);
        if (side != Side.Brand) return new(false, "iteration.forbidden", null);
        if (i.Status != IterationStatus.Submitted) return new(false, "iteration.bad_transition", null);

        i.FeedbackNote = req.FeedbackNote ?? i.FeedbackNote;
        var err = apply(i);
        if (err is not null) return new(false, err, null);
        i.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(iterationId, ct));
    }

    private async Task<IterationDto> LoadDto(Guid id, CancellationToken ct)
    {
        var iter = await _db.Iterations.FirstAsync(x => x.Id == id, ct);
        var contents = await _db.Contents
            .Where(c => c.IterationId == id)
            .Join(_db.Files, c => c.FileId, f => f.Id, (c, f) => new { c, f })
            .ToListAsync(ct);

        return new IterationDto
        {
            Id = iter.Id,
            ApplicationId = iter.ApplicationId,
            Round = iter.Round,
            Status = iter.Status,
            SubmissionNote = iter.SubmissionNote,
            FeedbackNote = iter.FeedbackNote,
            SubmittedAt = iter.SubmittedAt,
            RespondedAt = iter.RespondedAt,
            CreatedAt = iter.CreatedAt,
            UpdatedAt = iter.UpdatedAt,
            Contents = contents.Select(x => MapContent(x.c, x.f)).ToList(),
        };
    }

    private ContentDto MapContent(Content c, Models.File? f) => new()
    {
        Id = c.Id,
        IterationId = c.IterationId,
        FileId = c.FileId,
        FileUrl = f is null ? null : BuildFileUrl(f),
        FileName = f?.OriginalName,
        MimeType = f?.MimeType,
        FileType = f?.Type,
        Caption = c.Caption,
        PublishedUrl = c.PublishedUrl,
        PublishedAt = c.PublishedAt,
        CreatedAt = c.CreatedAt,
    };

    private string BuildFileUrl(Models.File f)
    {
        var request = _http.HttpContext?.Request;
        return request is null ? $"/api/v1/files/{f.Id}" : _files.BuildPublicUrl(request, f);
    }
}
