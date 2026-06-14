using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Trendly.Data;
using Trendly.Models;
using Trendly.Options;

namespace Trendly.Services;

public record VerificationResult(bool Success, string? ErrorCode);

public interface IVerificationCodeService
{
    Task<VerificationCode> CreateAsync(Guid? userId, VerificationChannel channel, VerificationPurpose purpose, string target, CancellationToken ct = default);
    Task<VerificationResult> VerifyAsync(string target, VerificationPurpose purpose, string code, CancellationToken ct = default);
}

public class VerificationCodeService : IVerificationCodeService
{
    private readonly ApplicationDbContext _db;
    private readonly IPasswordHasher _hasher;
    private readonly VerificationCodeOptions _options;
    private readonly ILogger<VerificationCodeService> _logger;

    public VerificationCodeService(
        ApplicationDbContext db,
        IPasswordHasher hasher,
        IOptions<VerificationCodeOptions> options,
        ILogger<VerificationCodeService> logger)
    {
        _db = db;
        _hasher = hasher;
        _options = options.Value;
        _logger = logger;
    }

    public async Task<VerificationCode> CreateAsync(Guid? userId, VerificationChannel channel, VerificationPurpose purpose, string target, CancellationToken ct = default)
    {
        var code = _options.DevStaticCode;
        var row = new VerificationCode
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Channel = channel,
            Purpose = purpose,
            Target = target,
            CodeHash = _hasher.Hash(code),
            ExpiresAt = DateTime.UtcNow.AddMinutes(_options.TtlMinutes),
        };

        _db.VerificationCodes.Add(row);
        await _db.SaveChangesAsync(ct);

        _logger.LogInformation("DEV VerificationCode issued: target={Target} purpose={Purpose} code={Code}", target, purpose, code);
        return row;
    }

    public async Task<VerificationResult> VerifyAsync(string target, VerificationPurpose purpose, string code, CancellationToken ct = default)
    {
        var row = await _db.VerificationCodes
            .Where(v => v.Target == target
                && v.Purpose == purpose
                && v.ConsumedAt == null
                && v.ExpiresAt > DateTime.UtcNow)
            .OrderByDescending(v => v.CreatedAt)
            .FirstOrDefaultAsync(ct);

        if (row is null)
            return new VerificationResult(false, "code.not_found_or_expired");

        if (row.AttemptCount >= _options.MaxAttempts)
            return new VerificationResult(false, "code.too_many_attempts");

        row.AttemptCount++;

        if (!_hasher.Verify(code, row.CodeHash))
        {
            await _db.SaveChangesAsync(ct);
            return new VerificationResult(false, "code.invalid");
        }

        row.ConsumedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        return new VerificationResult(true, null);
    }
}
