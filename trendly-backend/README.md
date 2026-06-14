# Trendly Backend

ASP.NET Core 9 Web API for the Trendly application. Provides authentication (JWT, OneID), campaigns, roles, Instagram/Instrack integration, and brand management. Uses PostgreSQL and Playwright for browser automation where needed.

## Requirements

- .NET 9 SDK
- PostgreSQL
- (Optional) Playwright browsers for Instagram/Instrack features when running locally (Docker image does not include them)

## Configuration

1. Copy the example env file and set your values:

   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and set at least:

   - **ConnectionStrings__DefaultConnection** - PostgreSQL connection string (Host, Port, Database, Username, Password)
   - **Jwt__Key** - Secret key for JWT signing (minimum 32 characters)

   Optional JWT settings (defaults in brackets):

   - Jwt__Issuer (TrendlyApp)
   - Jwt__Audience (TrendlyUsers)
   - Jwt__AccessTokenExpirationMinutes (15)
   - Jwt__RefreshTokenExpirationDays (7)

3. For local development you can also use `appsettings.Development.json` or environment variables instead of `.env` (`.env` is primarily for Docker).

## Running locally

1. Restore and run:

   ```bash
   dotnet restore
   dotnet run
   ```

   The API listens on the port configured in your launch settings or `ASPNETCORE_URLS` (e.g. http://localhost:5000).

2. Apply migrations if the database is empty:

   ```bash
   dotnet ef database update
   ```

   Ensure `ConnectionStrings:DefaultConnection` in appsettings or env points to your PostgreSQL instance.

## Docker

### Build and run with Docker Compose

1. Create `.env` from the example and fill in your values (see Configuration above):

   ```bash
   cp docker/.env.example docker/.env
   # Edit docker/.env: set ConnectionStrings__DefaultConnection and Jwt__Key
   ```

2. From the **project root**, build and start the app:

   ```bash
   docker compose -f docker/docker-compose.yml up --build
   ```

   The API is exposed on **port 8080** (http://localhost:8080).

3. Run in the background:

   ```bash
   docker compose -f docker/docker-compose.yml up -d --build
   ```

### Docker details

- **Layout**: Docker files are in the `docker/` folder. Run `docker build` and `docker compose` from the project root so the build context includes the full source.
- **Image**: Multi-stage build - .NET 9 SDK for build, then `mcr.microsoft.com/dotnet/aspnet:9.0-noble` for runtime.
- **Port**: Container listens on 8080; `docker/docker-compose.yml` maps host 8080 to container 8080.
- **Environment**: Config is passed via compose from your `.env` file. Do not commit `.env`; use `docker/.env.example` as a template.

### Build image only (without Compose)

From the project root:

```bash
docker build -f docker/Dockerfile -t trendly-backend .
docker run -p 8080:8080 \
  -e ConnectionStrings__DefaultConnection="Host=...;Port=5432;Database=trendly;..." \
  -e Jwt__Key="your-min-32-char-secret-key" \
  trendly-backend
```

Or use `./docker/build.sh` from the project root.

Replace the connection string and JWT key with your values. For more options (JWT issuer/audience, token expiration), add the corresponding `-e` flags or use a `.env` file with `docker compose`.

## API

Swagger/OpenAPI is available when the app is running (e.g. `/swagger`). Main areas:

- **Auth** - Login, refresh token
- **GovAuth** - OneID integration
- **Campaigns** - Campaign CRUD
- **Roles** - Role and access management
- **Brand** - Brand management
- **Instagram / Instrack** - Instagram-related and scraping endpoints

## Database

Migrations are in the `Migrations` folder. After changing the model:

```bash
dotnet ef migrations add YourMigrationName
dotnet ef database update
```

For Docker, run migrations against the same database your container uses (e.g. run `dotnet ef database update` locally with the production connection string, or add a migration step to your deployment pipeline).
