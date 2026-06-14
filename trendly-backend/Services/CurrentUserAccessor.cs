using System.Security.Claims;

namespace Trendly.Services;

public interface ICurrentUserAccessor
{
    Guid? UserId { get; }
    string? Role { get; }
    bool IsAuthenticated { get; }
    bool HasRole(params string[] roles);
}

public class CurrentUserAccessor : ICurrentUserAccessor
{
    private readonly IHttpContextAccessor _http;

    public CurrentUserAccessor(IHttpContextAccessor http) { _http = http; }

    public Guid? UserId
    {
        get
        {
            var raw = _http.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier);
            return Guid.TryParse(raw, out var id) ? id : null;
        }
    }

    public string? Role => _http.HttpContext?.User?.FindFirstValue(ClaimTypes.Role)
        ?? _http.HttpContext?.User?.FindFirstValue("role");

    public bool IsAuthenticated => _http.HttpContext?.User?.Identity?.IsAuthenticated == true;

    public bool HasRole(params string[] roles) =>
        Role is not null && roles.Any(r => string.Equals(r, Role, StringComparison.OrdinalIgnoreCase));
}
