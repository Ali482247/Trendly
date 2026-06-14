using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Trendly.Contracts.Auth;
using Trendly.Contracts.Users;
using Trendly.Data;
using Trendly.Models;
using Trendly.Options;

namespace Trendly.Services;

public record AuthOutcome<T>(bool Success, string? ErrorCode, T? Value);

public interface IAuthService
{
    Task<AuthOutcome<SignupResponse>> SignupAsync(SignupRequest req, CancellationToken ct = default);
    Task<AuthOutcome<AuthResponse>> VerifySignupAsync(VerifyRequest req, CancellationToken ct = default);
    Task<AuthOutcome<AuthResponse>> LoginAsync(LoginRequest req, string? userAgent, string? ip, CancellationToken ct = default);
    Task<AuthOutcome<AuthResponse>> RefreshAsync(string refreshToken, string? userAgent, string? ip, CancellationToken ct = default);
    Task LogoutAsync(string refreshToken, CancellationToken ct = default);
    Task<AuthOutcome<SignupResponse>> ForgotPasswordAsync(string target, CancellationToken ct = default);
    Task<AuthOutcome<object>> ResetPasswordAsync(ResetPasswordRequest req, CancellationToken ct = default);
    Task<AuthOutcome<SignupResponse>> ResendCodeAsync(ResendCodeRequest req, CancellationToken ct = default);
    Task<UserDto?> GetUserDtoAsync(Guid userId, CancellationToken ct = default);
}

public class AuthService : IAuthService
{
    private readonly ApplicationDbContext _db;
    private readonly IPasswordHasher _hasher;
    private readonly IJwtTokenService _jwt;
    private readonly IVerificationCodeService _verification;
    private readonly JwtOptions _jwtOptions;
    private readonly LocaleOptions _localeOptions;
    private readonly IFileStorageService _files;
    private readonly IHttpContextAccessor _http;

    public AuthService(
        ApplicationDbContext db,
        IPasswordHasher hasher,
        IJwtTokenService jwt,
        IVerificationCodeService verification,
        IOptions<JwtOptions> jwtOptions,
        IOptions<LocaleOptions> localeOptions,
        IFileStorageService files,
        IHttpContextAccessor http)
    {
        _db = db;
        _hasher = hasher;
        _jwt = jwt;
        _verification = verification;
        _jwtOptions = jwtOptions.Value;
        _localeOptions = localeOptions.Value;
        _files = files;
        _http = http;
    }

    // ---------------- Signup ----------------
    public async Task<AuthOutcome<SignupResponse>> SignupAsync(SignupRequest req, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(req.Email) && string.IsNullOrWhiteSpace(req.PhoneNumber))
            return new(false, "signup.missing_identifier", null);

        var email = req.Email?.Trim().ToLowerInvariant();
        var phone = req.PhoneNumber?.Trim();

        if (email is not null && await _db.Users.AnyAsync(u => u.Email == email, ct))
            return new(false, "signup.email_taken", null);

        if (phone is not null && await _db.Users.AnyAsync(u => u.PhoneNumber == phone, ct))
            return new(false, "signup.phone_taken", null);

        if (IsOrganizationRole(req.Role))
        {
            if (string.IsNullOrWhiteSpace(req.BrandName))
                return new(false, "signup.brand_name_required", null);
            if (req.AccountType is null)
                return new(false, "signup.account_type_required", null);
        }

        var roleId = req.Role switch
        {
            SignupRole.Brand => RoleIds.Brand,
            SignupRole.Agency => RoleIds.Agency,
            _ => RoleIds.Influencer,
        };
        var user = new User
        {
            Id = Guid.NewGuid(),
            RoleId = roleId,
            Email = email,
            PhoneNumber = phone,
            PasswordHash = _hasher.Hash(req.Password),
            Status = UserStatus.PendingVerification,
            Locale = req.Locale ?? _localeOptions.Default,
        };
        _db.Users.Add(user);

        if (IsOrganizationRole(req.Role))
        {
            var brand = new BrandProfile
            {
                Id = Guid.NewGuid(),
                BrandName = req.BrandName!.Trim(),
                AccountType = req.AccountType!.Value,
            };
            _db.BrandProfiles.Add(brand);

            _db.BrandProfileMembers.Add(new BrandProfileMember
            {
                Id = Guid.NewGuid(),
                BrandProfileId = brand.Id,
                UserId = user.Id,
                FullName = req.FullName.Trim(),
                Role = BrandMemberRole.Owner,
            });
        }
        else
        {
            _db.InfluencerProfiles.Add(new InfluencerProfile
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                FullName = req.FullName.Trim(),
                Source = InfluencerSource.Claimed,
                ClaimedAt = DateTime.UtcNow,
            });
        }

        await _db.SaveChangesAsync(ct);

        var target = email ?? phone!;
        var channel = email is not null ? VerificationChannel.Email : VerificationChannel.Sms;
        await _verification.CreateAsync(user.Id, channel, VerificationPurpose.Signup, target, ct);

        return new(true, null, new SignupResponse { UserId = user.Id, VerificationTarget = target, Channel = channel });
    }

    private static bool IsOrganizationRole(SignupRole role) =>
        role is SignupRole.Brand or SignupRole.Agency;

    // ---------------- Verify signup ----------------
    public async Task<AuthOutcome<AuthResponse>> VerifySignupAsync(VerifyRequest req, CancellationToken ct = default)
    {
        var result = await _verification.VerifyAsync(req.Target, VerificationPurpose.Signup, req.Code, ct);
        if (!result.Success) return new(false, result.ErrorCode, null);

        var target = req.Target;
        var user = await _db.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Email == target || u.PhoneNumber == target, ct);

        if (user is null) return new(false, "user.not_found", null);

        if (user.Email == target) user.EmailVerifiedAt = DateTime.UtcNow;
        else user.PhoneVerifiedAt = DateTime.UtcNow;

        user.Status = UserStatus.Active;
        user.LastLoginAt = DateTime.UtcNow;
        user.UpdatedAt = DateTime.UtcNow;

        var tokens = await IssueAndPersistTokensAsync(user, null, null, ct);
        await _db.SaveChangesAsync(ct);

        return new(true, null, await BuildAuthResponseAsync(user, tokens, ct));
    }

    // ---------------- Login ----------------
    public async Task<AuthOutcome<AuthResponse>> LoginAsync(LoginRequest req, string? userAgent, string? ip, CancellationToken ct = default)
    {
        var identifier = req.Identifier.Trim();
        var normalized = identifier.ToLowerInvariant();

        var user = await _db.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Email == normalized || u.PhoneNumber == identifier, ct);

        if (user is null || user.PasswordHash is null)
            return new(false, "login.invalid_credentials", null);

        if (!_hasher.Verify(req.Password, user.PasswordHash))
            return new(false, "login.invalid_credentials", null);

        if (user.Status == UserStatus.Inactive)
            return new(false, "login.inactive", null);

        if (user.Status == UserStatus.PendingVerification)
            return new(false, "login.pending_verification", null);

        user.LastLoginAt = DateTime.UtcNow;
        user.UpdatedAt = DateTime.UtcNow;

        var tokens = await IssueAndPersistTokensAsync(user, userAgent, ip, ct);
        await _db.SaveChangesAsync(ct);

        return new(true, null, await BuildAuthResponseAsync(user, tokens, ct));
    }

    // ---------------- Refresh ----------------
    public async Task<AuthOutcome<AuthResponse>> RefreshAsync(string refreshToken, string? userAgent, string? ip, CancellationToken ct = default)
    {
        var hash = _jwt.HashRefreshToken(refreshToken);
        var row = await _db.AuthTokens
            .Include(t => t.User).ThenInclude(u => u.Role)
            .FirstOrDefaultAsync(t => t.KeyHash == hash && t.Type == AuthTokenType.Refresh, ct);

        if (row is null || row.RevokedAt is not null || row.ExpiresAt < DateTime.UtcNow)
            return new(false, "refresh.invalid", null);

        // Rotation: revoke the old, issue a fresh pair
        row.RevokedAt = DateTime.UtcNow;
        var tokens = await IssueAndPersistTokensAsync(row.User, userAgent, ip, ct);
        await _db.SaveChangesAsync(ct);

        return new(true, null, await BuildAuthResponseAsync(row.User, tokens, ct));
    }

    // ---------------- Logout ----------------
    public async Task LogoutAsync(string refreshToken, CancellationToken ct = default)
    {
        var hash = _jwt.HashRefreshToken(refreshToken);
        var row = await _db.AuthTokens.FirstOrDefaultAsync(t => t.KeyHash == hash && t.Type == AuthTokenType.Refresh, ct);
        if (row is not null && row.RevokedAt is null)
        {
            row.RevokedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync(ct);
        }
    }

    // ---------------- Forgot / reset password ----------------
    public async Task<AuthOutcome<SignupResponse>> ForgotPasswordAsync(string target, CancellationToken ct = default)
    {
        var normalized = target.Trim().ToLowerInvariant();
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == normalized || u.PhoneNumber == target.Trim(), ct);
        if (user is null)
        {
            // Don't leak existence - respond success anyway
            return new(true, null, new SignupResponse { UserId = Guid.Empty, VerificationTarget = target, Channel = VerificationChannel.Email });
        }

        var actualTarget = user.Email ?? user.PhoneNumber!;
        var channel = user.Email is not null ? VerificationChannel.Email : VerificationChannel.Sms;
        await _verification.CreateAsync(user.Id, channel, VerificationPurpose.PasswordReset, actualTarget, ct);

        return new(true, null, new SignupResponse { UserId = user.Id, VerificationTarget = actualTarget, Channel = channel });
    }

    public async Task<AuthOutcome<object>> ResetPasswordAsync(ResetPasswordRequest req, CancellationToken ct = default)
    {
        var verify = await _verification.VerifyAsync(req.Target, VerificationPurpose.PasswordReset, req.Code, ct);
        if (!verify.Success) return new(false, verify.ErrorCode, null);

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == req.Target || u.PhoneNumber == req.Target, ct);
        if (user is null) return new(false, "user.not_found", null);

        user.PasswordHash = _hasher.Hash(req.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;

        // Revoke all existing refresh tokens on password change
        await _db.AuthTokens
            .Where(t => t.UserId == user.Id && t.Type == AuthTokenType.Refresh && t.RevokedAt == null)
            .ExecuteUpdateAsync(u => u.SetProperty(x => x.RevokedAt, DateTime.UtcNow), ct);

        await _db.SaveChangesAsync(ct);
        return new(true, null, new object());
    }

    // ---------------- Resend verification code ----------------
    public async Task<AuthOutcome<SignupResponse>> ResendCodeAsync(ResendCodeRequest req, CancellationToken ct = default)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == req.Target || u.PhoneNumber == req.Target, ct);
        if (user is null)
            return new(true, null, new SignupResponse { UserId = Guid.Empty, VerificationTarget = req.Target, Channel = VerificationChannel.Email });

        var channel = user.Email == req.Target ? VerificationChannel.Email : VerificationChannel.Sms;
        await _verification.CreateAsync(user.Id, channel, req.Purpose, req.Target, ct);
        return new(true, null, new SignupResponse { UserId = user.Id, VerificationTarget = req.Target, Channel = channel });
    }

    // ---------------- Helpers ----------------
    public async Task<UserDto?> GetUserDtoAsync(Guid userId, CancellationToken ct = default)
    {
        var user = await _db.Users
            .Include(u => u.Role)
            .Include(u => u.InfluencerProfile)!.ThenInclude(p => p!.ProfilePictureFile)
            .Include(u => u.AdminProfile)
            .Include(u => u.BrandMemberships).ThenInclude(m => m.BrandProfile).ThenInclude(b => b.ProfilePictureFile)
            .FirstOrDefaultAsync(u => u.Id == userId, ct);
        return user is null ? null : ToDto(user);
    }

    private async Task<IssuedTokens> IssueAndPersistTokensAsync(User user, string? userAgent, string? ip, CancellationToken ct)
    {
        var tokens = _jwt.Issue(user);
        _db.AuthTokens.Add(new AuthToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            Type = AuthTokenType.Refresh,
            KeyHash = _jwt.HashRefreshToken(tokens.RefreshToken),
            UserAgent = userAgent,
            IpAddress = ip,
            ExpiresAt = tokens.RefreshExpiresAt,
        });
        await Task.CompletedTask;
        return tokens;
    }

    private async Task<AuthResponse> BuildAuthResponseAsync(User user, IssuedTokens tokens, CancellationToken ct)
    {
        var dto = await GetUserDtoAsync(user.Id, ct);
        return new AuthResponse
        {
            AccessToken = tokens.AccessToken,
            RefreshToken = tokens.RefreshToken,
            AccessExpiresAt = tokens.AccessExpiresAt,
            RefreshExpiresAt = tokens.RefreshExpiresAt,
            User = dto ?? ToDto(user),
        };
    }

    private UserDto ToDto(User u) => new()
    {
        Id = u.Id,
        Email = u.Email,
        PhoneNumber = u.PhoneNumber,
        Role = u.Role?.Name ?? string.Empty,
        Status = u.Status,
        Locale = u.Locale,
        InfluencerProfile = u.InfluencerProfile is null ? null : new InfluencerProfileDto
        {
            Id = u.InfluencerProfile.Id,
            FullName = u.InfluencerProfile.FullName,
            Source = u.InfluencerProfile.Source,
            ProfilePictureUrl = BuildFileUrl(u.InfluencerProfile.ProfilePictureFile),
        },
        AdminProfile = u.AdminProfile is null ? null : new AdminProfileDto
        {
            Id = u.AdminProfile.Id,
            FullName = u.AdminProfile.FullName,
        },
        BrandMemberships = u.BrandMemberships
            .Where(m => m.LeftAt == null)
            .Select(m => new BrandMembershipDto
            {
                BrandProfileId = m.BrandProfileId,
                BrandName = m.BrandProfile?.BrandName ?? string.Empty,
                AccountType = m.BrandProfile?.AccountType ?? BrandAccountType.LegalEntity,
                Role = m.Role,
                ProfilePictureUrl = BuildFileUrl(m.BrandProfile?.ProfilePictureFile),
            })
            .ToList(),
    };

    private string? BuildFileUrl(Models.File? file)
    {
        if (file is null) return null;
        var request = _http.HttpContext?.Request;
        return request is null ? $"/api/v1/files/{file.Id}" : _files.BuildPublicUrl(request, file);
    }
}
