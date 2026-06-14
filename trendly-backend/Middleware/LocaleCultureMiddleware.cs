using System.Globalization;
using System.Security.Claims;
using Microsoft.Extensions.Options;
using Trendly.Models;
using Trendly.Options;

namespace Trendly.Middleware;

/// <summary>
/// Picks the request's culture. Accept-Language header wins because it
/// represents the user's *current* UI choice, which can change mid-session.
/// The JWT `locale` claim is the fallback (carries the stored preference
/// from the last login), and the configured <see cref="LocaleOptions.Default"/>
/// is the ultimate default.
/// </summary>
public class LocaleCultureMiddleware
{
    private readonly RequestDelegate _next;
    private readonly IOptionsMonitor<LocaleOptions> _options;

    public LocaleCultureMiddleware(RequestDelegate next, IOptionsMonitor<LocaleOptions> options)
    {
        _next = next;
        _options = options;
    }

    public async Task Invoke(HttpContext ctx)
    {
        var defaultLocale = _options.CurrentValue.Default;

        var resolved =
            ResolveFromHeader(ctx.Request.Headers.AcceptLanguage.ToString())
            ?? ResolveFromClaim(ctx.User?.FindFirstValue("locale"))
            ?? defaultLocale;

        var culture = new CultureInfo(CultureName(resolved));
        CultureInfo.CurrentCulture = culture;
        CultureInfo.CurrentUICulture = culture;

        ctx.Items[RequestLocaleKey] = resolved;

        await _next(ctx);
    }

    /// <summary>Resolved <see cref="Locale"/> for the current request.</summary>
    public const string RequestLocaleKey = "Trendly.RequestLocale";

    private static Locale? ResolveFromClaim(string? claim) =>
        Enum.TryParse<Locale>(claim, ignoreCase: true, out var locale) ? locale : null;

    private static Locale? ResolveFromHeader(string header)
    {
        if (string.IsNullOrWhiteSpace(header)) return null;
        var first = header.Split(',').FirstOrDefault()?.Split(';').FirstOrDefault()?.Trim();
        if (string.IsNullOrEmpty(first)) return null;
        return first.StartsWith("ru", StringComparison.OrdinalIgnoreCase) ? Locale.Ru
            : first.StartsWith("en", StringComparison.OrdinalIgnoreCase) ? Locale.En
            : first.StartsWith("uz", StringComparison.OrdinalIgnoreCase) ? Locale.Uz
            : null;
    }

    private static string CultureName(Locale locale) => locale switch
    {
        Locale.Ru => "ru-RU",
        Locale.En => "en-US",
        _ => "uz-UZ",
    };
}

public static class HttpContextLocaleExtensions
{
    /// <summary>
    /// Returns the locale resolved by <see cref="LocaleCultureMiddleware"/> for this request.
    /// Falls back to <see cref="LocaleOptions.Default"/> if the middleware didn't run
    /// (e.g., code path outside the normal pipeline).
    /// </summary>
    public static Locale GetRequestLocale(this HttpContext ctx)
    {
        if (ctx.Items.TryGetValue(LocaleCultureMiddleware.RequestLocaleKey, out var v) && v is Locale locale)
            return locale;
        return ctx.RequestServices.GetRequiredService<IOptionsMonitor<LocaleOptions>>().CurrentValue.Default;
    }
}
