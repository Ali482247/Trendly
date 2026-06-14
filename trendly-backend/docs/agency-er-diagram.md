# Trendly Agency ER Diagram

This diagram reflects the current backend model plus the Agency role addition.
Agency users reuse the existing organization profile tables (`BrandProfiles`,
`BrandProfileMembers`, billing, campaigns, folders) instead of introducing a
separate backend aggregate.

```mermaid
erDiagram
    Roles ||--o{ Users : assigns
    Users ||--o{ AuthTokens : issues
    Users ||--o{ VerificationCodes : receives
    Users ||--o{ UserSsoConnections : links
    Users ||--o| AdminProfiles : has
    Users ||--o| InfluencerProfiles : claims
    Users ||--o{ BrandProfileMembers : joins
    Users ||--o| Wallets : owns

    BrandProfiles ||--o{ BrandProfileMembers : has
    BrandProfiles ||--o{ BrandInvitations : sends
    BrandProfiles ||--o{ CompanyProfiles : owns
    BrandProfiles ||--o{ Campaigns : publishes
    BrandProfiles ||--o{ InfluencerFolders : manages
    BrandProfiles ||--o| BrandBillingProfiles : bills
    BrandProfiles }o--|| Files : logo

    CompanyProfiles }o--|| Categories : category
    CompanyProfiles ||--o{ Campaigns : scopes

    Campaigns ||--o{ CampaignMaterials : has
    Campaigns ||--o{ CampaignSearchNiches : targets
    Campaigns ||--o{ Applications : receives
    Campaigns }o--|| Files : cover
    Campaigns }o--o| WalletTransactions : payment_source

    CampaignMaterials }o--|| Files : file
    CampaignSearchNiches }o--|| Categories : category

    InfluencerProfiles ||--o{ SocialAccounts : owns
    InfluencerProfiles ||--o{ InfluencerCategories : tagged
    InfluencerProfiles ||--o{ Applications : participates
    InfluencerProfiles ||--o{ InfluencerFolderItems : saved
    InfluencerProfiles }o--|| Files : avatar

    InfluencerCategories }o--|| Categories : category
    InfluencerFolders ||--o{ InfluencerFolderItems : contains

    SocialAccounts ||--o| SocialAccountTokens : token
    SocialAccounts ||--o| SocialAccountStats : stats
    SocialAccounts ||--o| SocialAccountDemographics : demographics

    Applications ||--o{ Iterations : workflow
    Applications ||--o{ Disputes : can_raise
    Applications ||--o| Chats : conversation

    Iterations ||--o{ Contents : submissions
    Contents }o--|| Files : file

    Disputes ||--o| Chats : conversation
    Disputes }o--|| Users : initiator
    Disputes }o--o| Users : respondent
    Disputes }o--o| Users : resolver

    Chats ||--o{ ChatMembers : includes
    Chats ||--o{ ChatMessages : contains
    ChatMembers }o--|| Users : member
    ChatMessages }o--o| Users : sender
    ChatMessages ||--o{ ChatFiles : attaches
    ChatFiles }o--|| Files : file

    Files }o--o| Users : uploaded_by

    Wallets ||--o{ WalletTransactions : records
    ServiceCredentials ||--o{ SocialAccounts : hydrates_instagram_catalog
```

## Agency Mapping

- `Roles.Name = Agency` identifies an agency user.
- Agency signup creates a `User` plus an organization row in `BrandProfiles`
  and an owner row in `BrandProfileMembers`.
- Existing brand-scoped endpoints accept both `Brand` and `Agency` roles via
  the `RequireBrand` policy.
- Agency roster and folders use `InfluencerFolders` and
  `InfluencerFolderItems`.
- Agency campaign applications use existing `Applications`, `Iterations`,
  `Contents`, `Chats`, and `Disputes`.
- Agency finance uses existing `Wallets`, `WalletTransactions`, and
  `BrandBillingProfiles`.
