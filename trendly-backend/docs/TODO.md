# Outstanding Work

Items left to implement after this pass. Cross-referenced from code comments.

## Realtime chat
- **Where referenced:** `Services/ChatService.cs` `SendAsync` (`TODO(chat/realtime)`).
- **What's missing:** SignalR hub(s) that broadcast new messages + read receipts to chat members in real time. REST endpoints already persist messages; frontend currently needs to poll.
- **What needs building:**
  - Backend `Hubs/ChatHub.cs` with `Join(chatId)` / `Leave(chatId)` methods and server-push `OnMessage(chatId, ChatMessageDto)`.
  - DI-injected hub context in `ChatService.SendAsync` so sending triggers broadcast.
  - Frontend SignalR client wiring (package already installed: `@microsoft/signalr`).
- **Estimate:** half a day.

## Social provider OAuth flow
- **Where referenced:** `Services/SocialAccountService.cs` `ConnectAsync` (`TODO(social/oauth)`).
- **What's missing:** proper OAuth code-exchange endpoints for Facebook, Google, Telegram. Current `POST /social/accounts/connect` assumes the client already obtained a provider-issued access token.
- **What needs building:**
  - `AuthController` endpoints per provider: `GET /auth/oauth/{provider}/start` (returns redirect URL), `GET /auth/oauth/{provider}/callback?code=...`.
  - Server-side token exchange using provider app secret (store in `.env`, never in `appsettings.json`).
  - Encryption-at-rest for `SocialAccountToken.AccessToken` and `.RefreshToken` (currently plaintext).
- **Blockers:** Meta App ID + secret, Google OAuth client, Telegram bot token.

## Brand SSO (ONE ID / ERI / Google / Telegram)
- **Where referenced:** `Services/SsoConnectionService.cs` `UpsertAsync` (`TODO(sso/oauth)`).
- **What's missing:** real OAuth callbacks for each `SsoProvider`. Endpoints exist but accept the provider's external id straight from the client (trust issue).
- **What needs building:**
  - ONE ID callback controller: exchanges `code` → PINFL → `UserSsoConnection`.
  - ERI integration: digital-signature workflow beyond simple SSO; may need a dedicated `UserEriSignature` table.
  - Same per Google/Apple/Telegram.
- **Blockers:** credentials for each provider; ERI integration has legal/compliance requirements (consult counsel).

## Instagram Discovery + stats/demographics sync
- **Where referenced:** schema ready (`SocialAccountStats`, `SocialAccountDemographics`, `ServiceCredential.Provider=FacebookDiscovery`) but no worker yet.
- **What's missing:**
  - Background worker that pulls public-profile stats via Facebook Graph `business_discovery` using a long-lived app token.
  - Separate sync when a user connects their own FB account - pulls audience demographics via `/insights?metric=audience_gender_age,audience_country,audience_city,audience_locale`.
  - Token refresh worker for 60-day Discovery tokens (rotate-before-expiry).
- **What needs building:**
  - `Workers/InstagramDiscoveryWorker.cs` (hosted service, batches by `LastSyncedAt`).
  - `Workers/InstagramAudienceWorker.cs` (per connected account).
  - `Workers/FacebookDiscoveryTokenRotator.cs` (reads/writes `ServiceCredential` rows).

## Email + SMS senders
- **What's missing:** real integrations. Verification codes are currently the literal `VerificationCode:DevStaticCode` from config; no email or SMS is actually dispatched.
- **What needs building:**
  - `Services/Senders/ResendEmailSender.cs` (Resend API). Read key from `ServiceCredential(Provider=Resend, Purpose=Email)` or direct env var.
  - `Services/Senders/SmsTrafficSmsSender.cs` (existing SmsTraffic config; see `appsettings.json` `SmsTraffic.*`).
  - `IVerificationCodeService.CreateAsync` dispatches via channel-appropriate sender after persisting the row.
- **Templates:** translation-aware (use `User.Locale`).

## Profile picture full wiring
- **What's missing:** `Profile` pages allow upload, but there's no single endpoint that both uploads and patches the profile in one call.
- **Current flow:**
  1. `POST /api/v1/files` → returns `{ id }`.
  2. `PATCH /api/v1/influencers/me` or `PATCH /api/v1/brands/{brandId}` with `profilePictureFileId: id`.
- **Polish needed:** image validation, crop, resize on upload, CDN integration.

## Rate limiting
- **What's missing:** no global rate limiting.
- **Hotspots to guard first:** `POST /auth/signup`, `POST /auth/login`, `POST /auth/verify`, `POST /auth/resend`, `POST /auth/forgot-password`.
- **Implementation:** `Microsoft.AspNetCore.RateLimiting` is built-in on .NET 10 - fixed-window or sliding-window per IP + per-user bucket.

## Audit logging
- **What's missing:** granular audit for sensitive actions (brand ownership changes, dispute resolution, user deactivation).
- **Current state:** entity `CreatedAt` / `UpdatedAt` + `BrandProfileMember.LeftAt` only.

## Automated tests
- **What's missing:** zero test projects in repo. Recommended starter set:
  - `Trendly.Tests` (xUnit) with `WebApplicationFactory` - hit auth, brands, campaigns end-to-end against a Testcontainers Postgres.
  - Unit tests for `AuthService` transitions and `CampaignService` publish guards.

## File upload hardening
- **What's missing:** antivirus scan, size limits, allowed MIME whitelist, dedup via `Checksum` (column exists but not enforced).
- **Code:** `Services/FileStorageService.StoreAsync`.

## Admin flows
- **What's missing:** admin user self-service. There's no endpoint to create an admin; existing admins would need to be inserted via DB seed or manual migration. Keep intentional - admins aren't self-register.

## Campaign iteration extension requests (decided not to ship)
- **Decision:** `IterationExtensionRequest` table was removed during design. If you later want the mutual-approval flow, add:
  - `IterationExtensionRequest { Id, ApplicationId, RequestedByUserId, AdditionalIterations, Reason, Status, RespondedByUserId, RespondedAt }`.
  - On approve → bump `Application.MaxIterations`.

## Seed / dev data
- **What's missing:** no seeded admin account. Manual steps to bootstrap an admin today:
  1. `dotnet ef database update` (done).
  2. Run `POST /auth/signup` with role `Influencer` (only self-signup paths are Influencer/Brand), then manually update the row's `RoleId` to `RoleIds.Admin` in the DB and insert an `AdminProfiles` row.
  3. Prefer: add a dev-only seeder.

## Frontend follow-ups
- `features/auth/components/RegistrationLegalEntityVerificationStep.tsx` - step still rendered but not wired to backend (ERI flow not built). Either skip for LegalEntity, or gate with a feature flag until ERI lands.
- `features/auth/api/endpoints.ts` `changePassword` + `updateProfile` currently reject with `"not wired in this slice"` - implement once backend endpoints ship.
- `features/finances/*` - backend has no payments/transactions schema yet; all finance pages show stub data.
- Existing `shared/api/signalr.ts` - needs hub URLs swapped to new `Hubs/` once built.
