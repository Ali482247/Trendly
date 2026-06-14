using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Disputes;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services;

public record DisputeOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IDisputeService
{
    Task<DisputeOutcome<DisputeDto>> OpenAsync(Guid userId, OpenDisputeRequest req, CancellationToken ct = default);
    Task<DisputeOutcome<DisputeDto>> TakeAsync(Guid adminUserId, Guid disputeId, CancellationToken ct = default);
    Task<DisputeOutcome<DisputeDto>> ResolveAsync(Guid adminUserId, Guid disputeId, ResolveDisputeRequest req, CancellationToken ct = default);
    Task<DisputeOutcome<DisputeDto>> GetAsync(Guid userId, Guid disputeId, CancellationToken ct = default);
    Task<IReadOnlyList<DisputeDto>> ListMineAsync(Guid userId, CancellationToken ct = default);
}

public class DisputeService : IDisputeService
{
    private readonly ApplicationDbContext _db;
    public DisputeService(ApplicationDbContext db) { _db = db; }

    public async Task<DisputeOutcome<DisputeDto>> OpenAsync(Guid userId, OpenDisputeRequest req, CancellationToken ct = default)
    {
        var app = await _db.Applications
            .Include(a => a.Campaign)
            .Include(a => a.InfluencerProfile)
            .FirstOrDefaultAsync(a => a.Id == req.ApplicationId, ct);
        if (app is null) return new(false, "dispute.app_not_found", null);

        var isInfluencer = app.InfluencerProfile?.UserId == userId;
        var isBrand = await _db.BrandProfileMembers.AnyAsync(m => m.BrandProfileId == app.Campaign.BrandProfileId && m.UserId == userId && m.LeftAt == null, ct);
        if (!isInfluencer && !isBrand) return new(false, "dispute.forbidden", null);

        var respondentUserId = isInfluencer
            ? await _db.BrandProfileMembers.Where(m => m.BrandProfileId == app.Campaign.BrandProfileId && m.Role == BrandMemberRole.Owner).Select(m => (Guid?)m.UserId).FirstOrDefaultAsync(ct)
            : app.InfluencerProfile?.UserId;

        var dispute = new Dispute
        {
            Id = Guid.NewGuid(),
            ApplicationId = req.ApplicationId,
            InitiatorUserId = userId,
            RespondentUserId = respondentUserId,
            Reason = req.Reason,
            Details = req.Details,
            Status = DisputeStatus.Open,
        };
        _db.Disputes.Add(dispute);

        var chat = new Chat { Id = Guid.NewGuid(), Type = ChatType.Dispute, DisputeId = dispute.Id };
        _db.Chats.Add(chat);

        _db.ChatMembers.Add(new ChatMember { Id = Guid.NewGuid(), ChatId = chat.Id, UserId = userId });
        if (respondentUserId is not null)
            _db.ChatMembers.Add(new ChatMember { Id = Guid.NewGuid(), ChatId = chat.Id, UserId = respondentUserId.Value });

        _db.ChatMessages.Add(new ChatMessage
        {
            Id = Guid.NewGuid(),
            ChatId = chat.Id,
            Type = ChatMessageType.System,
            Body = $"Dispute opened: {req.Reason}",
        });

        // Persist initiator's details + attached files as the first user message,
        // so the dispute chat opens with full context for the respondent.
        var hasDetails = !string.IsNullOrWhiteSpace(req.Details);
        var hasFiles = req.FileIds is not null && req.FileIds.Count > 0;
        if (hasDetails || hasFiles)
        {
            var firstMessage = new ChatMessage
            {
                Id = Guid.NewGuid(),
                ChatId = chat.Id,
                SenderUserId = userId,
                Type = ChatMessageType.User,
                Body = hasDetails ? req.Details!.Trim() : string.Empty,
            };
            _db.ChatMessages.Add(firstMessage);

            if (hasFiles)
            {
                foreach (var fid in req.FileIds!.Distinct())
                    _db.ChatFiles.Add(new ChatFile { Id = Guid.NewGuid(), ChatMessageId = firstMessage.Id, FileId = fid });
            }
        }

        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(dispute.Id, ct));
    }

    public async Task<DisputeOutcome<DisputeDto>> TakeAsync(Guid adminUserId, Guid disputeId, CancellationToken ct = default)
    {
        var dispute = await _db.Disputes.FirstOrDefaultAsync(d => d.Id == disputeId, ct);
        if (dispute is null) return new(false, "dispute.not_found", null);
        if (dispute.Status != DisputeStatus.Open) return new(false, "dispute.bad_transition", null);

        dispute.Status = DisputeStatus.UnderReview;
        dispute.UpdatedAt = DateTime.UtcNow;

        var chat = await _db.Chats.FirstOrDefaultAsync(c => c.DisputeId == dispute.Id, ct);
        if (chat is not null)
        {
            var alreadyMember = await _db.ChatMembers.AnyAsync(m => m.ChatId == chat.Id && m.UserId == adminUserId, ct);
            if (!alreadyMember)
                _db.ChatMembers.Add(new ChatMember { Id = Guid.NewGuid(), ChatId = chat.Id, UserId = adminUserId, Role = ChatMemberRole.Moderator });

            _db.ChatMessages.Add(new ChatMessage
            {
                Id = Guid.NewGuid(),
                ChatId = chat.Id,
                Type = ChatMessageType.System,
                Body = "Admin joined the dispute.",
            });
        }

        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(dispute.Id, ct));
    }

    public async Task<DisputeOutcome<DisputeDto>> ResolveAsync(Guid adminUserId, Guid disputeId, ResolveDisputeRequest req, CancellationToken ct = default)
    {
        if (req.Outcome != DisputeStatus.ResolvedForInitiator && req.Outcome != DisputeStatus.ResolvedForRespondent && req.Outcome != DisputeStatus.Cancelled)
            return new(false, "dispute.invalid_outcome", null);

        var dispute = await _db.Disputes.FirstOrDefaultAsync(d => d.Id == disputeId, ct);
        if (dispute is null) return new(false, "dispute.not_found", null);
        if (dispute.Status == DisputeStatus.ResolvedForInitiator || dispute.Status == DisputeStatus.ResolvedForRespondent || dispute.Status == DisputeStatus.Cancelled)
            return new(false, "dispute.bad_transition", null);

        dispute.Status = req.Outcome;
        dispute.ResolutionNote = req.ResolutionNote;
        dispute.ResolvedByUserId = adminUserId;
        dispute.ResolvedAt = DateTime.UtcNow;
        dispute.UpdatedAt = DateTime.UtcNow;

        var chat = await _db.Chats.FirstOrDefaultAsync(c => c.DisputeId == dispute.Id, ct);
        if (chat is not null)
        {
            _db.ChatMessages.Add(new ChatMessage
            {
                Id = Guid.NewGuid(),
                ChatId = chat.Id,
                Type = ChatMessageType.System,
                Body = $"Dispute resolved: {req.Outcome}" + (string.IsNullOrWhiteSpace(req.ResolutionNote) ? "" : $" - {req.ResolutionNote}"),
            });
        }

        await _db.SaveChangesAsync(ct);
        return new(true, null, await LoadDto(dispute.Id, ct));
    }

    public async Task<DisputeOutcome<DisputeDto>> GetAsync(Guid userId, Guid disputeId, CancellationToken ct = default)
    {
        var d = await _db.Disputes.FirstOrDefaultAsync(x => x.Id == disputeId, ct);
        if (d is null) return new(false, "dispute.not_found", null);
        if (d.InitiatorUserId != userId && d.RespondentUserId != userId)
        {
            // Allow any chat member (e.g. admin) to view.
            var isChatMember = await _db.Chats.AnyAsync(c => c.DisputeId == disputeId && c.Members.Any(m => m.UserId == userId), ct);
            if (!isChatMember) return new(false, "dispute.forbidden", null);
        }
        return new(true, null, await LoadDto(disputeId, ct));
    }

    public async Task<IReadOnlyList<DisputeDto>> ListMineAsync(Guid userId, CancellationToken ct = default)
    {
        var ids = await _db.Disputes
            .Where(d => d.InitiatorUserId == userId || d.RespondentUserId == userId)
            .OrderByDescending(d => d.UpdatedAt)
            .Select(d => d.Id)
            .ToListAsync(ct);
        var list = new List<DisputeDto>();
        foreach (var id in ids) list.Add(await LoadDto(id, ct));
        return list;
    }

    private async Task<DisputeDto> LoadDto(Guid id, CancellationToken ct)
    {
        var d = await _db.Disputes.FirstAsync(x => x.Id == id, ct);
        var chatId = await _db.Chats.Where(c => c.DisputeId == id).Select(c => (Guid?)c.Id).FirstOrDefaultAsync(ct);
        return new DisputeDto
        {
            Id = d.Id,
            ApplicationId = d.ApplicationId,
            InitiatorUserId = d.InitiatorUserId,
            RespondentUserId = d.RespondentUserId,
            ResolvedByUserId = d.ResolvedByUserId,
            Reason = d.Reason,
            Details = d.Details,
            Status = d.Status,
            ResolutionNote = d.ResolutionNote,
            ResolvedAt = d.ResolvedAt,
            CreatedAt = d.CreatedAt,
            UpdatedAt = d.UpdatedAt,
            ChatId = chatId,
        };
    }
}
