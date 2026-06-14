using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Trendly.Data;
using Trendly.Models;

namespace Trendly.Services.Social;

/// <summary>
/// One-shot bootstrap of the Instagram Business Discovery credential into the
/// <see cref="ServiceCredential"/> table.
///
/// Boot rule:
/// <list type="number">
/// <item>If an active, non-expired <c>FacebookDiscovery/Discovery</c> row exists,
///   keep it - the DB is the source of truth and ops may have rotated it
///   manually or via OAuth refresh.</item>
/// <item>Otherwise, take the short-lived token from <c>Instagram:DiscoveryToken</c>
///   and exchange it for a long-lived (~60 day) token via Graph
///   <c>/oauth/access_token?grant_type=fb_exchange_token</c>. Store the
///   exchanged token plus its <c>ExpiresAt</c>.</item>
/// <item>If the exchange fails (e.g. the configured token is already a page
///   token, or any HTTP error), store the configured token as-is so the worker
///   can still attempt calls - the circuit breaker in
///   <see cref="InstagramDiscoveryService"/> handles auth failures cleanly.</item>
/// </list>
/// </summary>
public interface IDiscoveryCredentialSeeder
{
    /// <summary>
    /// Ensures the <c>FacebookDiscovery/Discovery</c> credential row is present
    /// and usable. Returns <c>true</c> when a new row was inserted (or replaced
    /// an expired one), <c>false</c> when the existing row was kept or no
    /// config was available to bootstrap from.
    /// </summary>
    Task<bool> EnsureAsync(CancellationToken ct = default);
}

public class DiscoveryCredentialSeeder : IDiscoveryCredentialSeeder
{
    private static readonly TimeSpan ExchangeTimeout = TimeSpan.FromSeconds(10);

    private readonly ApplicationDbContext _db;
    private readonly IConfiguration _config;
    private readonly IHttpClientFactory _httpFactory;
    private readonly ILogger<DiscoveryCredentialSeeder> _logger;

    public DiscoveryCredentialSeeder(
        ApplicationDbContext db,
        IConfiguration config,
        IHttpClientFactory httpFactory,
        ILogger<DiscoveryCredentialSeeder> logger)
    {
        _db = db;
        _config = config;
        _httpFactory = httpFactory;
        _logger = logger;
    }

    public async Task<bool> EnsureAsync(CancellationToken ct = default)
    {
        var existing = await LoadActiveCredentialAsync(ct);
        var bootstrap = ReadBootstrapConfig();

        // Three skip conditions, evaluated in order:
        //   1. No config to bootstrap from AND no existing row - log and bail.
        //   2. Existing row matches the configured token AND isn't expired - keep it.
        //   3. Existing row's token differs from config OR is expired - replace it
        //      so an operator can rotate by editing appsettings + restarting.
        if (bootstrap is null && existing is null)
        {
            _logger.LogWarning(
                "Discovery credential bootstrap skipped - Instagram:DiscoveryToken or " +
                "Instagram:CallerIgUserId is not set. The Instagram sync worker will idle " +
                "until you POST a credential or set those config values.");
            return false;
        }

        if (bootstrap is null && existing is not null)
        {
            _logger.LogDebug("Discovery credential present, no config bootstrap available - keeping the DB row.");
            return false;
        }

        if (existing is not null && !IsExpired(existing) && TokensMatch(existing, bootstrap!))
        {
            _logger.LogDebug("Discovery credential already present, matches config, not expired; skipping bootstrap.");
            return false;
        }

        if (existing is not null)
        {
            var reason = IsExpired(existing) ? "expired" : "differs from current Instagram:DiscoveryToken";
            _logger.LogInformation(
                "Existing Discovery credential {Id} {Reason}; replacing from config.",
                existing.Id, reason);
            existing.IsActive = false;
            existing.UpdatedAt = DateTime.UtcNow;
        }

        // bootstrap is guaranteed non-null here: the two `bootstrap is null` early
        // returns above eliminate the null cases. Compiler flow analysis can't see
        // through the combined conditions, hence the null-forgiving operator.
        var bootstrapNonNull = bootstrap!;

        var exchange = await TryExchangeForLongLivedAsync(bootstrapNonNull, ct);
        var (accessToken, expiresAt, source) = exchange is not null
            ? (exchange.AccessToken, exchange.ExpiresAt, "long-lived (exchanged)")
            : (bootstrapNonNull.ShortLivedToken, (DateTime?)null, "config (exchange failed)");

        var now = DateTime.UtcNow;
        _db.ServiceCredentials.Add(new ServiceCredential
        {
            Id = Guid.NewGuid(),
            Provider = Trendly.Models.ServiceProvider.FacebookDiscovery,
            Purpose = ServicePurpose.Discovery,
            AccessToken = accessToken,
            ExpiresAt = expiresAt,
            // Store the source short-lived token alongside the callerIgUserId so
            // the next boot can detect when the operator rotated the config and
            // replace this row instead of silently keeping the old one.
            Notes = JsonSerializer.Serialize(new
            {
                callerIgUserId = bootstrapNonNull.CallerIgUserId,
                sourceConfigTokenHash = HashToken(bootstrapNonNull.ShortLivedToken),
            }),
            IsActive = true,
            RotatedAt = exchange is not null ? now : null,
            CreatedAt = now,
            UpdatedAt = now,
        });

        await _db.SaveChangesAsync(ct);

        _logger.LogInformation(
            "Discovery credential bootstrapped from {Source}; ExpiresAt={ExpiresAt}.",
            source, expiresAt);
        return true;
    }

    private Task<ServiceCredential?> LoadActiveCredentialAsync(CancellationToken ct) =>
        _db.ServiceCredentials
            .Where(c => c.Provider == Trendly.Models.ServiceProvider.FacebookDiscovery
                        && c.Purpose == ServicePurpose.Discovery
                        && c.IsActive)
            .OrderByDescending(c => c.UpdatedAt)
            .FirstOrDefaultAsync(ct);

    private static bool IsExpired(ServiceCredential credential) =>
        credential.ExpiresAt is { } expiry && expiry < DateTime.UtcNow;

    private BootstrapConfig? ReadBootstrapConfig()
    {
        var token = _config["Instagram:DiscoveryToken"];
        var callerIgUserId = _config["Instagram:CallerIgUserId"];
        if (string.IsNullOrWhiteSpace(token) || string.IsNullOrWhiteSpace(callerIgUserId)) return null;

        return new BootstrapConfig(
            ShortLivedToken: token.Trim(),
            CallerIgUserId: callerIgUserId.Trim(),
            AppId: _config["Instagram:AppId"]?.Trim(),
            AppSecret: _config["Instagram:AppSecret"]?.Trim(),
            ApiVersion: _config["Instagram:ApiVersion"]?.Trim() ?? "v25.0");
    }

    /// <summary>
    /// Calls <c>GET /oauth/access_token?grant_type=fb_exchange_token</c> to
    /// upgrade the configured short-lived token to a long-lived (~60 day) one.
    /// Returns <c>null</c> on any failure - the caller falls back to storing
    /// the configured token as-is.
    /// </summary>
    private async Task<TokenExchangeResult?> TryExchangeForLongLivedAsync(
        BootstrapConfig bootstrap, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(bootstrap.AppId) || string.IsNullOrWhiteSpace(bootstrap.AppSecret))
        {
            _logger.LogWarning(
                "Discovery token exchange skipped - Instagram:AppId or Instagram:AppSecret is missing. " +
                "Storing the configured DiscoveryToken as-is. To get a long-lived token automatically, " +
                "set both values in appsettings/.env.");
            return null;
        }

        var url =
            $"https://graph.facebook.com/{bootstrap.ApiVersion}/oauth/access_token" +
            $"?grant_type=fb_exchange_token" +
            $"&client_id={Uri.EscapeDataString(bootstrap.AppId)}" +
            $"&client_secret={Uri.EscapeDataString(bootstrap.AppSecret)}" +
            $"&fb_exchange_token={Uri.EscapeDataString(bootstrap.ShortLivedToken)}";

        try
        {
            var client = _httpFactory.CreateClient();
            client.Timeout = ExchangeTimeout;

            using var response = await client.GetAsync(url, ct);
            var body = await response.Content.ReadAsStringAsync(ct);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning(
                    "Discovery token exchange failed: HTTP {Status}. Body: {Body}. " +
                    "Falling back to the configured token (no expiry recorded).",
                    (int)response.StatusCode, Snip(body));
                return null;
            }

            return ParseExchangeResponse(body);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
        catch (Exception ex)
        {
            _logger.LogWarning(
                ex,
                "Discovery token exchange threw before completing; falling back to the configured token.");
            return null;
        }
    }

    private static TokenExchangeResult? ParseExchangeResponse(string body)
    {
        using var doc = JsonDocument.Parse(body);
        var root = doc.RootElement;

        if (!root.TryGetProperty("access_token", out var tokenEl) || tokenEl.ValueKind != JsonValueKind.String)
        {
            return null;
        }

        var token = tokenEl.GetString();
        if (string.IsNullOrWhiteSpace(token)) return null;

        DateTime? expiresAt = null;
        if (root.TryGetProperty("expires_in", out var expEl) && expEl.ValueKind == JsonValueKind.Number)
        {
            // Subtract a small buffer so we re-rotate before Graph itself rejects the token.
            var seconds = Math.Max(expEl.GetInt64() - 60, 0);
            expiresAt = DateTime.UtcNow.AddSeconds(seconds);
        }

        return new TokenExchangeResult(token, expiresAt);
    }

    private static string Snip(string s) => s.Length <= 400 ? s : s[..400] + "…";

    /// <summary>
    /// Checks whether the existing DB row was bootstrapped from the same
    /// short-lived config token currently in <c>appsettings.json</c>. A
    /// mismatch means the operator rotated the config and we should replace
    /// the DB row on next boot.
    ///
    /// Compares against the SHA-256 of the source token stashed in
    /// <c>Notes.sourceConfigTokenHash</c> rather than the AccessToken itself
    /// (the DB row may hold an exchanged long-lived token, which would never
    /// equal the configured short-lived token directly).
    /// </summary>
    private static bool TokensMatch(ServiceCredential existing, BootstrapConfig bootstrap)
    {
        if (string.IsNullOrWhiteSpace(existing.Notes)) return false;
        try
        {
            using var doc = JsonDocument.Parse(existing.Notes);
            if (!doc.RootElement.TryGetProperty("sourceConfigTokenHash", out var hashEl)) return false;
            var storedHash = hashEl.GetString();
            return !string.IsNullOrWhiteSpace(storedHash)
                && string.Equals(storedHash, HashToken(bootstrap.ShortLivedToken), StringComparison.OrdinalIgnoreCase);
        }
        catch
        {
            return false;
        }
    }

    private static string HashToken(string token)
    {
        var bytes = System.Text.Encoding.UTF8.GetBytes(token);
        var hash = System.Security.Cryptography.SHA256.HashData(bytes);
        return Convert.ToHexString(hash);
    }

    private sealed record BootstrapConfig(
        string ShortLivedToken,
        string CallerIgUserId,
        string? AppId,
        string? AppSecret,
        string ApiVersion);

    private sealed record TokenExchangeResult(string AccessToken, DateTime? ExpiresAt);
}
