using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace Trendly.OpenApi;

/// <summary>
/// Registers a Bearer JWT security scheme on the generated OpenAPI document.
/// Swagger UI renders this as an "Authorize" button where you paste a token
/// once and it's attached to every request.
/// </summary>
public class BearerSecuritySchemeTransformer : IOpenApiDocumentTransformer
{
    public Task TransformAsync(
        OpenApiDocument document,
        OpenApiDocumentTransformerContext context,
        CancellationToken ct)
    {
        document.Components ??= new OpenApiComponents();
        var schemes = document.Components.SecuritySchemes
            ?? new Dictionary<string, IOpenApiSecurityScheme>();
        schemes["Bearer"] = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            In = ParameterLocation.Header,
            Description = "Paste the JWT access token returned by /auth/login or /auth/verify.",
        };
        document.Components.SecuritySchemes = schemes;

        return Task.CompletedTask;
    }
}
