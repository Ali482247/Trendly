# syntax=docker/dockerfile:1.7

# ---- Build stage ----
# SDK tag must match the TargetFramework in Trendly.csproj (currently net10.0).
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy the project file first for better layer caching of `dotnet restore`.
COPY ["Trendly.csproj", "."]
RUN dotnet restore "Trendly.csproj"

# Then the rest of the source. Keep .dockerignore in sync so we don't bake
# bin/, obj/, or the dev .env into the image.
COPY . .
RUN dotnet publish "Trendly.csproj" \
    -c Release \
    -o /app/publish \
    --no-restore \
    /p:UseAppHost=false

# ---- Runtime stage ----
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# curl is used by the Docker HEALTHCHECK below; tiny footprint, worth it.
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production
ENV DOTNET_RUNNING_IN_CONTAINER=true

EXPOSE 8080

# Liveness probe: the app exposes /health/live (always cheap, never touches
# external dependencies) so the orchestrator can restart genuinely-dead pods
# without flapping when Redis or the DB hiccup.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD curl --fail --silent http://localhost:8080/health/live || exit 1

ENTRYPOINT ["dotnet", "Trendly.dll"]
