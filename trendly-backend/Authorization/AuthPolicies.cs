using Microsoft.AspNetCore.Authorization;

namespace Trendly.Authorization;

public static class AuthPolicies
{
    public const string RequireBrand = "RequireBrand";
    public const string RequireInfluencer = "RequireInfluencer";
    public const string RequireAdmin = "RequireAdmin";

    public static void Configure(AuthorizationOptions options)
    {
        options.AddPolicy(RequireBrand, p => p.RequireRole("Brand", "Agency"));
        options.AddPolicy(RequireInfluencer, p => p.RequireRole("Influencer"));
        options.AddPolicy(RequireAdmin, p => p.RequireRole("Admin"));
    }
}
