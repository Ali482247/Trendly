using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Trendly.Contracts.Categories;
using Trendly.Data;
using Trendly.Middleware;
using Trendly.Models;

namespace Trendly.Controllers;

[ApiController]
[Route("categories")]
[AllowAnonymous]
public class CategoriesController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public CategoriesController(ApplicationDbContext db) { _db = db; }

    /// <summary>
    /// Lists all categories. <c>lang</c> overrides the request locale (uz/ru/en);
    /// <c>search</c> filters by name in any locale (case-insensitive contains).
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<CategoryDto>>> List(
        [FromQuery] string? lang,
        [FromQuery] string? search,
        CancellationToken ct)
    {
        var locale = ResolveLocale(lang) ?? HttpContext.GetRequestLocale();

        var query = _db.Categories.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var needle = search.Trim().ToLower();
            query = query.Where(c =>
                c.NameUz.ToLower().Contains(needle) ||
                c.NameRu.ToLower().Contains(needle) ||
                c.NameEn.ToLower().Contains(needle));
        }

        // Order by the resolved locale's name to match what the client will display.
        query = locale switch
        {
            Locale.Ru => query.OrderBy(c => c.NameRu),
            Locale.En => query.OrderBy(c => c.NameEn),
            _ => query.OrderBy(c => c.NameUz),
        };

        var rows = await query.ToListAsync(ct);

        return Ok(rows.Select(c => new CategoryDto
        {
            Id = c.Id,
            Name = c.NameFor(locale),
            NameUz = c.NameUz,
            NameRu = c.NameRu,
            NameEn = c.NameEn,
        }).ToList());
    }

    private static Locale? ResolveLocale(string? lang)
    {
        if (string.IsNullOrWhiteSpace(lang)) return null;
        return Enum.TryParse<Locale>(lang, ignoreCase: true, out var parsed) ? parsed : null;
    }
}
