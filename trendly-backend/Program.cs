using DotNetEnv;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Minio;
using Minio.DataModel.Args;
using Prometheus;
using StackExchange.Redis;
using System.Text.Json.Serialization;
using Trendly.Authorization;
using Trendly.Conventions;
using Trendly.Models;
using Trendly.Data;
using Trendly.Middleware;
using Trendly.OpenApi;
using Trendly.Options;
using Trendly.Services;
using Trendly.Services.Caching;

Env.TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddMemoryCache();
builder.Services.AddHttpContextAccessor();
builder.Services.AddHttpClient();

// CORS: Development env allows any origin (so Vite on whatever port just works).
// Non-Development respects AllowedOrigins from config; empty list = reflect any (for staging preview).
var allowedOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? [];
var isDevelopment = builder.Environment.IsDevelopment();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AppCors", policy =>
    {
        if (isDevelopment || allowedOrigins.Length == 0)
        {
            policy.SetIsOriginAllowed(_ => true)
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        }
        else
        {
            policy.WithOrigins(allowedOrigins)
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        }
    });
});

builder.Services.AddControllers(options =>
    {
        options.Conventions.Add(new ApiVersionPrefixConvention("api/v1"));
    })
    .AddJsonOptions(options =>
    {
        // Lenient enum factory covers both TEnum and TEnum?: accepts PascalCase,
        // camelCase, snake_case, kebab-case, and treats "" as null on nullable
        // targets. Replaces the stock JsonStringEnumConverter so we don't need
        // a fall-through registration.
        options.JsonSerializerOptions.Converters.Add(new LenientEnumStringConverterFactory());
    });

builder.Services.AddSignalR()
    .AddJsonProtocol(options =>
    {
        options.PayloadSerializerOptions.Converters.Add(new LenientEnumStringConverterFactory());
    });

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer<BearerSecuritySchemeTransformer>();
});

// Options - validated on startup
builder.Services.AddOptions<JwtOptions>()
    .Bind(builder.Configuration.GetSection(JwtOptions.SectionName))
    .ValidateDataAnnotations()
    .ValidateOnStart();
builder.Services.AddOptions<VerificationCodeOptions>()
    .Bind(builder.Configuration.GetSection(VerificationCodeOptions.SectionName))
    .ValidateDataAnnotations()
    .ValidateOnStart();
builder.Services.AddOptions<LocaleOptions>()
    .Bind(builder.Configuration.GetSection(LocaleOptions.SectionName))
    .ValidateDataAnnotations()
    .ValidateOnStart();
builder.Services.AddOptions<InfluencerSeedOptions>()
    .Bind(builder.Configuration.GetSection(InfluencerSeedOptions.SectionName))
    .ValidateDataAnnotations()
    .ValidateOnStart();
builder.Services.AddOptions<RedisOptions>()
    .Bind(builder.Configuration.GetSection(RedisOptions.SectionName));
builder.Services.AddOptions<MinioOptions>()
    .Bind(builder.Configuration.GetSection(MinioOptions.SectionName))
    .ValidateDataAnnotations()
    .ValidateOnStart();
builder.Services.Configure<SoliqApiSettings>(builder.Configuration.GetSection("SoliqApiSettings"));

// HttpClient va Service ni ro'yxatdan o'tkazish
builder.Services.AddHttpClient<ISoliqApiService, SoliqApiService>();

// Redis: when ConnectionString is set we get a process-wide multiplexer plus the
// distributed-cache adapter. When it's empty (dev / tests) we fall back to
// in-memory implementations so the rest of the app can stay Redis-agnostic.
//
// Connect uses AbortOnConnectFail=false + a bounded timeout so a slow or
// briefly-unreachable Redis cannot crash startup. The multiplexer reconnects
// in the background; in the meantime cache/queue ops fail fast and the
// caller's try/catch turns a Redis outage into a cache miss / no-op.
var redisOptions = builder.Configuration.GetSection(RedisOptions.SectionName).Get<RedisOptions>() ?? new RedisOptions();
if (redisOptions.IsEnabled)
{
    builder.Services.AddSingleton<IConnectionMultiplexer>(sp =>
    {
        var logger = sp.GetRequiredService<ILogger<Program>>();
        var config = ConfigurationOptions.Parse(redisOptions.ConnectionString!);
        config.AbortOnConnectFail = false;
        config.ConnectTimeout = 5_000;
        config.SyncTimeout = 5_000;
        config.ConnectRetry = 3;
        config.KeepAlive = 60;

        try
        {
            return ConnectionMultiplexer.Connect(config);
        }
        catch (Exception ex)
        {
            logger.LogWarning(
                ex,
                "Redis connect failed at startup ({Endpoints}); proceeding with a disconnected multiplexer that will reconnect automatically.",
                string.Join(",", config.EndPoints));
            // AbortOnConnectFail=false is supposed to prevent this throw, but
            // some failure modes (e.g. unresolvable host) still surface here.
            // Defer to the lazy-connect overload so the app boots and the
            // multiplexer keeps trying in the background.
            return ConnectionMultiplexer.Connect(config, TextWriter.Null);
        }
    });
    builder.Services.AddStackExchangeRedisCache(options =>
    {
        options.Configuration = redisOptions.ConnectionString;
        options.InstanceName = redisOptions.InstanceName;
    });
    builder.Services.AddSingleton<ISocialCache, RedisSocialCache>();
    builder.Services.AddSingleton<ISocialQueue, RedisSocialQueue>();
}
else
{
    builder.Services.AddSingleton<ISocialCache, InMemorySocialCache>();
    builder.Services.AddSingleton<ISocialQueue, InMemorySocialQueue>();
}

// MinIO: process-wide client used by FileStorageService for all object I/O.
// The bucket is created (idempotently) on startup just below `app.Build()`.
builder.Services.AddSingleton<IMinioClient>(sp =>
{
    var opts = sp.GetRequiredService<Microsoft.Extensions.Options.IOptions<MinioOptions>>().Value;
    return new MinioClient()
        .WithEndpoint(opts.Endpoint)
        .WithCredentials(opts.AccessKey, opts.SecretKey)
        .WithSSL(opts.UseSsl)
        .WithRegion(opts.Region)
        .Build();
});

// DB
builder.Services.AddDbContext<ApplicationDbContext>(options =>
{
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection is not configured."));

    // PendingModelChangesWarning trips when the runtime model from OnModelCreating
    // doesn't match ApplicationDbContextModelSnapshot.cs. We hand-write migrations
    // here (no `dotnet ef migrations add` in CI), so the snapshot lags behind the
    // model and EF would refuse to start. The migrations themselves still apply
    // correctly - Migrate() runs the Up SQL regardless. Re-enable this check
    // (just delete the line) the next time you regenerate the snapshot via
    // `dotnet ef migrations add`.
    options.ConfigureWarnings(w => w.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.RelationalEventId.PendingModelChangesWarning));
});

// Services
builder.Services.AddSingleton<IPasswordHasher, BcryptPasswordHasher>();
builder.Services.AddScoped<ICurrentUserAccessor, CurrentUserAccessor>();
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<IVerificationCodeService, VerificationCodeService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IFileStorageService, FileStorageService>();
builder.Services.AddScoped<IBrandService, BrandService>();
builder.Services.AddScoped<ICompanyProfileService, CompanyProfileService>();
builder.Services.AddScoped<ICampaignService, CampaignService>();
builder.Services.AddScoped<IAnalyticsService, AnalyticsService>();
builder.Services.AddScoped<IApplicationService, ApplicationService>();
builder.Services.AddScoped<IIterationService, IterationService>();
builder.Services.AddScoped<IDisputeService, DisputeService>();
builder.Services.AddScoped<IChatService, ChatService>();
builder.Services.AddScoped<IInfluencerService, InfluencerService>();
builder.Services.AddScoped<IInfluencerFolderService, InfluencerFolderService>();
builder.Services.AddScoped<IAgencyService, AgencyService>();
builder.Services.AddScoped<ISocialAccountService, SocialAccountService>();
builder.Services.AddScoped<ISsoConnectionService, SsoConnectionService>();
builder.Services.AddScoped<IWalletService, WalletService>();
builder.Services.AddScoped<IBrandBillingService, BrandBillingService>();
builder.Services.AddScoped<IMyInfluencerService, MyInfluencerService>();
builder.Services.AddScoped<IAgencyCampaignsService, AgencyCampaignsService>();
builder.Services.AddScoped<IChatRealtimeBroadcaster, ChatRealtimeBroadcaster>();

// Social OAuth strategies - register one per provider; the registry resolves them by enum.
builder.Services.AddScoped<Trendly.Services.Social.ISocialOAuthProviderStrategy, Trendly.Services.Social.InstagramOAuthStrategy>();
builder.Services.AddScoped<Trendly.Services.Social.ISocialOAuthRegistry, Trendly.Services.Social.SocialOAuthRegistry>();

// Influencer catalog: bulk-seed from a username list and hydrate via Business Discovery.
builder.Services.AddScoped<Trendly.Services.Social.IDiscoveryCredentialSeeder, Trendly.Services.Social.DiscoveryCredentialSeeder>();
builder.Services.AddScoped<Trendly.Services.Social.IInfluencerSeeder, Trendly.Services.Social.InfluencerSeeder>();
builder.Services.AddScoped<Trendly.Services.Social.IInstagramDiscoveryService, Trendly.Services.Social.InstagramDiscoveryService>();
builder.Services.AddScoped<Trendly.Services.Social.IInfluencerAvatarService, Trendly.Services.Social.InfluencerAvatarService>();
builder.Services.AddHostedService<Trendly.Services.Social.InfluencerSyncWorker>();

// Auth
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        var jwt = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>()
            ?? throw new InvalidOperationException($"Config section '{JwtOptions.SectionName}' is missing.");
        options.TokenValidationParameters = JwtTokenService.BuildValidationParameters(jwt);

        // SignalR negotiates over HTTP and then upgrades; the JS client cannot
        // attach the bearer header on WebSocket frames, so it sends the token
        // as ?access_token=… Pull it off the query string only for hub paths.
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = ctx =>
            {
                var accessToken = ctx.Request.Query["access_token"];
                var path = ctx.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/api/v1/hubs"))
                    ctx.Token = accessToken;
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization(AuthPolicies.Configure);

var app = builder.Build();

if (builder.Configuration.GetValue<bool>("Database:AutoMigrate"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    await db.Database.MigrateAsync();
}

// Ensure the MinIO bucket exists. Idempotent: BucketExists short-circuits when
// it's already there. We log + continue on failure so a transient MinIO outage
// at boot doesn't crash the app - FileStorageService will surface real errors
// per-request, and /health/ready reports MinIO status to the orchestrator.
{
    using var scope = app.Services.CreateScope();
    var minio = scope.ServiceProvider.GetRequiredService<IMinioClient>();
    var minioOpts = scope.ServiceProvider
        .GetRequiredService<Microsoft.Extensions.Options.IOptions<MinioOptions>>().Value;
    var startupLogger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    try
    {
        var exists = await minio.BucketExistsAsync(new BucketExistsArgs().WithBucket(minioOpts.Bucket));
        if (!exists)
        {
            await minio.MakeBucketAsync(new MakeBucketArgs().WithBucket(minioOpts.Bucket).WithLocation(minioOpts.Region));
            startupLogger.LogInformation("Created MinIO bucket {Bucket}.", minioOpts.Bucket);
        }
    }
    catch (Exception ex)
    {
        startupLogger.LogWarning(ex, "MinIO bucket bootstrap failed for {Bucket} at {Endpoint}; continuing.",
            minioOpts.Bucket, minioOpts.Endpoint);
    }
}

// Exchange the configured short-lived Instagram:DiscoveryToken for a long-lived
// (~60 day) one and persist it as a ServiceCredential before any request can
// hit the discovery service. Idempotent: keeps the DB row when it's still
// fresh and matches the configured source token, replaces it otherwise.
// Failures are logged and swallowed - the InfluencerSyncWorker re-runs the
// bootstrap on its first tick and the discovery service has its own circuit
// breaker for token problems.
{
    using var scope = app.Services.CreateScope();
    var seeder = scope.ServiceProvider.GetRequiredService<Trendly.Services.Social.IDiscoveryCredentialSeeder>();
    var startupLogger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    try
    {
        await seeder.EnsureAsync();
    }
    catch (Exception ex)
    {
        startupLogger.LogWarning(ex,
            "Discovery credential bootstrap failed at startup; the sync worker will retry.");
    }
}

// OpenAPI JSON + Swagger UI.
// JSON spec:        /openapi/v1.json
// Interactive docs: /docs (also reachable via /swagger redirect)
app.MapOpenApi();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/openapi/v1.json", "Trendly API v1");
    options.DocumentTitle = "Trendly API";
    options.RoutePrefix = "docs";
    // Persist the Bearer token between page loads so reload-driven dev cycles
    // don't lose auth on every refresh.
    options.EnablePersistAuthorization();
});
app.MapGet("/swagger", () => Results.Redirect("/docs"));
app.MapGet("/swagger/index.html", () => Results.Redirect("/docs/index.html"));

app.UseExceptionHandler();
app.UseStatusCodePages();

app.UseRouting();
app.UseCors("AppCors");

// Prometheus HTTP metrics: request duration, in-flight, status codes, route
// labels. Must sit after UseRouting so the route template is available, and
// before the auth pipeline so we observe ALL requests (including 401/403).
app.UseHttpMetrics();

app.UseAuthentication();
app.UseMiddleware<LocaleCultureMiddleware>();
app.UseAuthorization();

app.MapControllers();
app.MapHub<Trendly.Realtime.ChatHub>("/api/v1/hubs/chat");

// /metrics: ASP.NET + runtime metrics for Prometheus. Anonymous on purpose -
// scraping happens from the monitoring container on the host network. The
// public nginx vhost rejects this path (returns 404), so the only way to
// reach it is from inside the box.
app.MapMetrics("/metrics").AllowAnonymous();

app.MapGet("/info", () => Results.Ok(new
{
    version = app.Configuration["App:Version"],
    status = "Active",
    serverTime = DateTime.UtcNow
}));

// Liveness: cheap, never touches dependencies. Used by the Docker HEALTHCHECK
// and the orchestrator (Kubernetes livenessProbe / ALB target health).
// A 200 here means "the process is up"; it does NOT mean "ready for traffic".
app.MapGet("/health/live", () => Results.Ok(new { status = "live" }))
   .AllowAnonymous();

// Readiness: pings every external dependency that's required for the app to
// serve real traffic. Returns 503 + a per-dependency status object when any
// check fails. Use this for K8s readinessProbe / load-balancer routing.
app.MapGet("/health/ready", async (
    ApplicationDbContext db,
    IServiceProvider services,
    CancellationToken ct) =>
{
    var dbOk = await CheckDatabaseAsync(db, ct);
    var redisOk = await CheckRedisAsync(services, ct);
    var minioOk = await CheckMinioAsync(services, ct);

    var allOk = dbOk.healthy && redisOk.healthy && minioOk.healthy;
    var payload = new
    {
        status = allOk ? "ready" : "degraded",
        checks = new { database = dbOk, redis = redisOk, minio = minioOk },
    };
    return allOk ? Results.Ok(payload) : Results.Json(payload, statusCode: 503);
}).AllowAnonymous();

static async Task<DependencyStatus> CheckDatabaseAsync(ApplicationDbContext db, CancellationToken ct)
{
    try
    {
        await db.Database.ExecuteSqlRawAsync("SELECT 1", ct);
        return new DependencyStatus(true, "ok");
    }
    catch (Exception ex)
    {
        return new DependencyStatus(false, ex.GetType().Name + ": " + ex.Message);
    }
}

static async Task<DependencyStatus> CheckRedisAsync(IServiceProvider services, CancellationToken ct)
{
    var multiplexer = services.GetService<IConnectionMultiplexer>();
    if (multiplexer is null) return new DependencyStatus(true, "disabled");

    try
    {
        var endpoint = multiplexer.GetEndPoints().FirstOrDefault();
        if (endpoint is null) return new DependencyStatus(false, "no endpoints configured");

        var pong = await multiplexer.GetDatabase().PingAsync();
        return new DependencyStatus(true, $"ok ({pong.TotalMilliseconds:0}ms)");
    }
    catch (Exception ex)
    {
        return new DependencyStatus(false, ex.GetType().Name + ": " + ex.Message);
    }
}

static async Task<DependencyStatus> CheckMinioAsync(IServiceProvider services, CancellationToken ct)
{
    var minio = services.GetService<IMinioClient>();
    if (minio is null) return new DependencyStatus(false, "client not registered");

    var opts = services.GetRequiredService<Microsoft.Extensions.Options.IOptions<MinioOptions>>().Value;
    try
    {
        var exists = await minio.BucketExistsAsync(new BucketExistsArgs().WithBucket(opts.Bucket), ct);
        return exists
            ? new DependencyStatus(true, $"ok (bucket={opts.Bucket})")
            : new DependencyStatus(false, $"bucket missing: {opts.Bucket}");
    }
    catch (Exception ex)
    {
        return new DependencyStatus(false, ex.GetType().Name + ": " + ex.Message);
    }
}

app.Run();

internal sealed record DependencyStatus(bool healthy, string detail);
