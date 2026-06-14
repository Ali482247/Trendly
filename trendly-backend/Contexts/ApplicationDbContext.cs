using Microsoft.EntityFrameworkCore;
using Trendly.Models;

namespace Trendly.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    // Identity
    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<AuthToken> AuthTokens => Set<AuthToken>();
    public DbSet<VerificationCode> VerificationCodes => Set<VerificationCode>();
    public DbSet<UserSsoConnection> UserSsoConnections => Set<UserSsoConnection>();

    // Profiles
    public DbSet<InfluencerProfile> InfluencerProfiles => Set<InfluencerProfile>();
    public DbSet<InfluencerFolder> InfluencerFolders => Set<InfluencerFolder>();
    public DbSet<InfluencerFolderItem> InfluencerFolderItems => Set<InfluencerFolderItem>();
    public DbSet<BrandProfile> BrandProfiles => Set<BrandProfile>();
    public DbSet<BrandProfileMember> BrandProfileMembers => Set<BrandProfileMember>();
    public DbSet<BrandInvitation> BrandInvitations => Set<BrandInvitation>();

    // Agency
    public DbSet<Agency> Agencies => Set<Agency>();
    public DbSet<AgencyMember> AgencyMembers => Set<AgencyMember>();
    public DbSet<AgencyBrand> AgencyBrands => Set<AgencyBrand>();
    public DbSet<AgencyInvitation> AgencyInvitations => Set<AgencyInvitation>();

    // Influencer Contracts
    public DbSet<InfluencerContract> InfluencerContracts => Set<InfluencerContract>();
    public DbSet<ContractChangeRequest> ContractChangeRequests => Set<ContractChangeRequest>();

    public DbSet<AdminProfile> AdminProfiles => Set<AdminProfile>();
    public DbSet<CompanyProfile> CompanyProfiles => Set<CompanyProfile>();

    // Social
    public DbSet<SocialAccount> SocialAccounts => Set<SocialAccount>();
    public DbSet<SocialAccountToken> SocialAccountTokens => Set<SocialAccountToken>();
    public DbSet<SocialAccountStats> SocialAccountStats => Set<SocialAccountStats>();
    public DbSet<SocialAccountDemographics> SocialAccountDemographics => Set<SocialAccountDemographics>();

    // Taxonomy
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<InfluencerCategory> InfluencerCategories => Set<InfluencerCategory>();
    public DbSet<CampaignSearchNiche> CampaignSearchNiches => Set<CampaignSearchNiche>();

    // Campaign
    public DbSet<Campaign> Campaigns => Set<Campaign>();
    public DbSet<CampaignMaterial> CampaignMaterials => Set<CampaignMaterial>();
    public DbSet<Application> Applications => Set<Application>();
    public DbSet<Iteration> Iterations => Set<Iteration>();
    public DbSet<Content> Contents => Set<Content>();

    // Analytics
    public DbSet<AnalyticsTemplate> AnalyticsTemplates => Set<AnalyticsTemplate>();

    // Dispute
    public DbSet<Dispute> Disputes => Set<Dispute>();

    // Chat
    public DbSet<Chat> Chats => Set<Chat>();
    public DbSet<ChatMember> ChatMembers => Set<ChatMember>();
    public DbSet<ChatMessage> ChatMessages => Set<ChatMessage>();
    public DbSet<ChatFile> ChatFiles => Set<ChatFile>();

    // Files
    public DbSet<Models.File> Files => Set<Models.File>();

    // Services
    public DbSet<ServiceCredential> ServiceCredentials => Set<ServiceCredential>();

    // Finance
    public DbSet<Wallet> Wallets => Set<Wallet>();
    public DbSet<WalletTransaction> WalletTransactions => Set<WalletTransaction>();
    public DbSet<BrandBillingProfile> BrandBillingProfiles => Set<BrandBillingProfile>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        ConfigureEnumsAsStrings(modelBuilder);
        ConfigureIdentity(modelBuilder);
        ConfigureProfiles(modelBuilder);
        ConfigureSocial(modelBuilder);
        ConfigureTaxonomy(modelBuilder);
        ConfigureCampaign(modelBuilder);
        ConfigureAnalytics(modelBuilder);
        ConfigureDispute(modelBuilder);
        ConfigureChat(modelBuilder);
        ConfigureFiles(modelBuilder);
        ConfigureServiceCredential(modelBuilder);
        ConfigureFinance(modelBuilder);
        ConfigureInfluencerContracts(modelBuilder);
        SeedRoles(modelBuilder);
        SeedCategories(modelBuilder);
    }

    // -------------------- Enum → text --------------------
    private static void ConfigureEnumsAsStrings(ModelBuilder b)
    {
        b.Entity<User>().Property(x => x.Status).HasConversion<string>();
        b.Entity<User>().Property(x => x.Locale).HasConversion<string>();
        b.Entity<AuthToken>().Property(x => x.Type).HasConversion<string>();
        b.Entity<VerificationCode>().Property(x => x.Channel).HasConversion<string>();
        b.Entity<VerificationCode>().Property(x => x.Purpose).HasConversion<string>();
        b.Entity<UserSsoConnection>().Property(x => x.Provider).HasConversion<string>();

        b.Entity<InfluencerProfile>().Property(x => x.Gender).HasConversion<string>();
        b.Entity<InfluencerProfile>().Property(x => x.Country).HasConversion<string>();
        b.Entity<InfluencerProfile>().Property(x => x.City).HasConversion<string>();
        b.Entity<InfluencerProfile>().Property(x => x.Source).HasConversion<string>();

        b.Entity<BrandProfile>().Property(x => x.AccountType).HasConversion<string>();
        b.Entity<BrandProfileMember>().Property(x => x.Role).HasConversion<string>();
        b.Entity<BrandInvitation>().Property(x => x.Role).HasConversion<string>();
        b.Entity<BrandInvitation>().Property(x => x.Status).HasConversion<string>();
        b.Entity<CompanyProfile>().Property(x => x.SpecialCategory).HasConversion<string>();
        b.Entity<Agency>().Property(x => x.Plan).HasConversion<string>();
        b.Entity<AgencyMember>().Property(x => x.Role).HasConversion<string>();
        b.Entity<AgencyInvitation>().Property(x => x.Role).HasConversion<string>();
        b.Entity<AgencyInvitation>().Property(x => x.Status).HasConversion<string>();

        b.Entity<SocialAccount>().Property(x => x.Provider).HasConversion<string>();

        b.Entity<Campaign>().Property(x => x.Status).HasConversion<string>();
        b.Entity<Campaign>().Property(x => x.Visibility).HasConversion<string>();
        b.Entity<Campaign>().Property(x => x.Goal).HasConversion<string>();
        b.Entity<Campaign>().Property(x => x.SearchMode).HasConversion<string>();
        b.Entity<Campaign>().Property(x => x.SearchCountry).HasConversion<string>();
        b.Entity<Campaign>().Property(x => x.SearchGender).HasConversion<string>();
        b.Entity<Campaign>().Property(x => x.CampaignModel).HasConversion<string>();
        b.Entity<Campaign>().Property(x => x.ActionType).HasConversion<string>();
        b.Entity<Campaign>().Property(x => x.KpiType).HasConversion<string>();

        b.Entity<Application>().Property(x => x.Direction).HasConversion<string>();
        b.Entity<Application>().Property(x => x.Status).HasConversion<string>();
        b.Entity<Iteration>().Property(x => x.Status).HasConversion<string>();

        b.Entity<Dispute>().Property(x => x.Reason).HasConversion<string>();
        b.Entity<Dispute>().Property(x => x.Status).HasConversion<string>();

        b.Entity<Chat>().Property(x => x.Type).HasConversion<string>();
        b.Entity<ChatMember>().Property(x => x.Role).HasConversion<string>();
        b.Entity<ChatMessage>().Property(x => x.Type).HasConversion<string>();

        b.Entity<Models.File>().Property(x => x.Type).HasConversion<string>();

        b.Entity<ServiceCredential>().Property(x => x.Provider).HasConversion<string>();
        b.Entity<ServiceCredential>().Property(x => x.Purpose).HasConversion<string>();

        b.Entity<WalletTransaction>().Property(x => x.Type).HasConversion<string>();
        b.Entity<WalletTransaction>().Property(x => x.Status).HasConversion<string>();
    }

    // -------------------- Identity --------------------
    private static void ConfigureIdentity(ModelBuilder b)
    {
        b.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique().HasFilter("\"Email\" IS NOT NULL");
            e.HasIndex(u => u.PhoneNumber).IsUnique().HasFilter("\"PhoneNumber\" IS NOT NULL");

            e.HasOne(u => u.Role)
                .WithMany(r => r.Users)
                .HasForeignKey(u => u.RoleId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<AuthToken>(e =>
        {
            e.HasIndex(t => t.UserId);
            e.HasIndex(t => t.KeyHash);
            e.HasOne(t => t.User).WithMany().HasForeignKey(t => t.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<VerificationCode>(e =>
        {
            e.HasIndex(v => new { v.Target, v.Purpose, v.ExpiresAt });
            e.HasOne(v => v.User).WithMany().HasForeignKey(v => v.UserId).OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<UserSsoConnection>(e =>
        {
            e.HasIndex(s => new { s.Provider, s.ExternalId }).IsUnique();
            e.HasOne(s => s.User)
                .WithMany(u => u.SsoConnections)
                .HasForeignKey(s => s.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    // -------------------- Profiles --------------------
    private static void ConfigureProfiles(ModelBuilder b)
    {
        b.Entity<InfluencerProfile>(e =>
        {
            e.HasIndex(p => p.UserId).IsUnique().HasFilter("\"UserId\" IS NOT NULL");

            e.HasOne(p => p.User)
                .WithOne(u => u.InfluencerProfile)
                .HasForeignKey<InfluencerProfile>(p => p.UserId)
                .OnDelete(DeleteBehavior.SetNull);

            e.HasOne(p => p.ProfilePictureFile)
                .WithMany()
                .HasForeignKey(p => p.ProfilePictureFileId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<BrandProfile>(e =>
        {
            e.HasOne(p => p.ProfilePictureFile)
                .WithMany()
                .HasForeignKey(p => p.ProfilePictureFileId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<BrandProfileMember>(e =>
        {
            e.HasIndex(m => new { m.BrandProfileId, m.UserId }).IsUnique();

            e.HasOne(m => m.BrandProfile)
                .WithMany(p => p.Members)
                .HasForeignKey(m => m.BrandProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(m => m.User)
                .WithMany(u => u.BrandMemberships)
                .HasForeignKey(m => m.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(m => m.InvitedByUser)
                .WithMany()
                .HasForeignKey(m => m.InvitedByUserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<BrandInvitation>(e =>
        {
            e.HasIndex(i => new { i.BrandProfileId, i.Email })
                .IsUnique()
                .HasFilter("\"Status\" = 'Pending'");

            e.HasOne(i => i.BrandProfile)
                .WithMany(p => p.Invitations)
                .HasForeignKey(i => i.BrandProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(i => i.InvitedByUser)
                .WithMany()
                .HasForeignKey(i => i.InvitedByUserId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<AdminProfile>(e =>
        {
            e.HasIndex(p => p.UserId).IsUnique();
            e.HasOne(p => p.User)
                .WithOne(u => u.AdminProfile)
                .HasForeignKey<AdminProfile>(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<CompanyProfile>(e =>
        {
            e.HasOne(c => c.BrandProfile)
                .WithMany(p => p.CompanyProfiles)
                .HasForeignKey(c => c.BrandProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(c => c.Category)
                .WithMany()
                .HasForeignKey(c => c.CategoryId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<InfluencerFolder>(e =>
        {
            e.HasIndex(f => f.BrandProfileId);
            e.HasIndex(f => new { f.BrandProfileId, f.Name }).IsUnique();

            e.HasOne(f => f.BrandProfile)
                .WithMany()
                .HasForeignKey(f => f.BrandProfileId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<InfluencerFolderItem>(e =>
        {
            e.HasIndex(i => new { i.FolderId, i.InfluencerProfileId }).IsUnique();
            e.HasIndex(i => i.InfluencerProfileId);

            e.HasOne(i => i.Folder)
                .WithMany(f => f.Items)
                .HasForeignKey(i => i.FolderId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(i => i.InfluencerProfile)
                .WithMany()
                .HasForeignKey(i => i.InfluencerProfileId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    // -------------------- Social --------------------
    private static void ConfigureSocial(ModelBuilder b)
    {
        b.Entity<SocialAccount>(e =>
        {
            e.HasIndex(s => new { s.Provider, s.ExternalId }).IsUnique();
            e.HasIndex(s => s.Handle);

            e.HasOne(s => s.InfluencerProfile)
                .WithMany(p => p.SocialAccounts)
                .HasForeignKey(s => s.InfluencerProfileId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<SocialAccountToken>(e =>
        {
            e.HasIndex(t => t.SocialAccountId).IsUnique();
            e.HasOne(t => t.SocialAccount)
                .WithOne(s => s.Token)
                .HasForeignKey<SocialAccountToken>(t => t.SocialAccountId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<SocialAccountStats>(e =>
        {
            e.HasIndex(s => s.SocialAccountId).IsUnique();
            e.HasOne(s => s.SocialAccount)
                .WithOne(sa => sa.Stats)
                .HasForeignKey<SocialAccountStats>(s => s.SocialAccountId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<SocialAccountDemographics>(e =>
        {
            e.HasIndex(d => d.SocialAccountId).IsUnique();
            e.HasOne(d => d.SocialAccount)
                .WithOne(sa => sa.Demographics)
                .HasForeignKey<SocialAccountDemographics>(d => d.SocialAccountId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    // -------------------- Taxonomy --------------------
    private static void ConfigureTaxonomy(ModelBuilder b)
    {
        b.Entity<InfluencerCategory>(e =>
        {
            e.HasKey(x => new { x.InfluencerProfileId, x.CategoryId });
            e.HasOne(x => x.InfluencerProfile)
                .WithMany(p => p.Categories)
                .HasForeignKey(x => x.InfluencerProfileId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Category)
                .WithMany(c => c.InfluencerLinks)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<CampaignSearchNiche>(e =>
        {
            e.HasKey(x => new { x.CampaignId, x.CategoryId });
            e.HasOne(x => x.Campaign)
                .WithMany(c => c.SearchNiches)
                .HasForeignKey(x => x.CampaignId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Category)
                .WithMany(c => c.CampaignLinks)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    // -------------------- Campaign --------------------
    private static void ConfigureCampaign(ModelBuilder b)
    {
        b.Entity<Campaign>(e =>
        {
            e.Property(c => c.Currency).HasMaxLength(3);

            e.HasOne(c => c.BrandProfile)
                .WithMany(p => p.Campaigns)
                .HasForeignKey(c => c.BrandProfileId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(c => c.CompanyProfile)
                .WithMany(cp => cp.Campaigns)
                .HasForeignKey(c => c.CompanyProfileId)
                .OnDelete(DeleteBehavior.SetNull);

            e.HasOne(c => c.CoverFile)
                .WithMany()
                .HasForeignKey(c => c.CoverFileId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<CampaignMaterial>(e =>
        {
            e.HasOne(m => m.Campaign)
                .WithMany(c => c.Materials)
                .HasForeignKey(m => m.CampaignId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(m => m.File)
                .WithMany()
                .HasForeignKey(m => m.FileId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<Application>(e =>
        {
            e.HasIndex(a => new { a.CampaignId, a.InfluencerProfileId }).IsUnique();
            e.HasIndex(a => new { a.CampaignId, a.Status });
            e.HasIndex(a => new { a.InfluencerProfileId, a.Status });

            e.HasOne(a => a.Campaign)
                .WithMany(c => c.Applications)
                .HasForeignKey(a => a.CampaignId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(a => a.InfluencerProfile)
                .WithMany(p => p.Applications)
                .HasForeignKey(a => a.InfluencerProfileId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<Iteration>(e =>
        {
            e.HasIndex(i => new { i.ApplicationId, i.Round }).IsUnique();
            e.HasOne(i => i.Application)
                .WithMany(a => a.Iterations)
                .HasForeignKey(i => i.ApplicationId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<Content>(e =>
        {
            e.HasOne(c => c.Iteration)
                .WithMany(i => i.Contents)
                .HasForeignKey(c => c.IterationId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(c => c.File)
                .WithMany()
                .HasForeignKey(c => c.FileId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureAnalytics(ModelBuilder b)
    {
        b.Entity<AnalyticsTemplate>(e =>
        {
            e.HasIndex(t => new { t.UserId, t.UpdatedAt });
            e.Property(t => t.Name).HasMaxLength(200);
            e.Property(t => t.Period).HasMaxLength(80);
            e.Property(t => t.Metric).HasMaxLength(32);
            e.Property(t => t.ValueFormat).HasMaxLength(32);
            e.Property(t => t.Visualization).HasMaxLength(32);
            e.Property(t => t.Size).HasMaxLength(16);

            e.HasOne(t => t.User)
                .WithMany()
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(t => t.Campaign)
                .WithMany()
                .HasForeignKey(t => t.CampaignId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }

    // -------------------- Dispute --------------------
    private static void ConfigureDispute(ModelBuilder b)
    {
        b.Entity<Dispute>(e =>
        {
            e.HasOne(d => d.Application)
                .WithMany(a => a.Disputes)
                .HasForeignKey(d => d.ApplicationId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(d => d.InitiatorUser)
                .WithMany()
                .HasForeignKey(d => d.InitiatorUserId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(d => d.RespondentUser)
                .WithMany()
                .HasForeignKey(d => d.RespondentUserId)
                .OnDelete(DeleteBehavior.SetNull);

            e.HasOne(d => d.ResolvedByUser)
                .WithMany()
                .HasForeignKey(d => d.ResolvedByUserId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }

    // -------------------- Chat --------------------
    private static void ConfigureChat(ModelBuilder b)
    {
        b.Entity<Chat>(e =>
        {
            e.ToTable(t => t.HasCheckConstraint(
                "CK_Chat_Type_FK",
                "(\"Type\" = 'Direct' AND \"ApplicationId\" IS NULL AND \"DisputeId\" IS NULL) OR " +
                "(\"Type\" = 'Application' AND \"ApplicationId\" IS NOT NULL AND \"DisputeId\" IS NULL) OR " +
                "(\"Type\" = 'Dispute' AND \"DisputeId\" IS NOT NULL AND \"ApplicationId\" IS NULL)"));

            e.HasOne(c => c.Application)
                .WithOne(a => a.Chat)
                .HasForeignKey<Chat>(c => c.ApplicationId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(c => c.Dispute)
                .WithOne(d => d.Chat)
                .HasForeignKey<Chat>(c => c.DisputeId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<ChatMember>(e =>
        {
            e.HasIndex(m => new { m.ChatId, m.UserId }).IsUnique();
            e.HasIndex(m => m.UserId);

            e.HasOne(m => m.Chat)
                .WithMany(c => c.Members)
                .HasForeignKey(m => m.ChatId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(m => m.User)
                .WithMany()
                .HasForeignKey(m => m.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<ChatMessage>(e =>
        {
            e.HasIndex(m => new { m.ChatId, m.CreatedAt });

            e.HasOne(m => m.Chat)
                .WithMany(c => c.Messages)
                .HasForeignKey(m => m.ChatId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(m => m.SenderUser)
                .WithMany()
                .HasForeignKey(m => m.SenderUserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<ChatFile>(e =>
        {
            e.HasOne(f => f.ChatMessage)
                .WithMany(m => m.Files)
                .HasForeignKey(f => f.ChatMessageId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(f => f.File)
                .WithMany()
                .HasForeignKey(f => f.FileId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }

    // -------------------- Files --------------------
    private static void ConfigureFiles(ModelBuilder b)
    {
        b.Entity<Models.File>(e =>
        {
            e.HasIndex(f => f.Checksum);
            e.HasOne(f => f.UploadedByUser)
                .WithMany()
                .HasForeignKey(f => f.UploadedByUserId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }

    // -------------------- ServiceCredential --------------------
    private static void ConfigureServiceCredential(ModelBuilder b)
    {
        b.Entity<ServiceCredential>(e =>
        {
            e.HasIndex(s => new { s.Provider, s.Purpose })
                .IsUnique()
                .HasFilter("\"IsActive\" = true");
        });
    }

    // -------------------- Finance --------------------
    private static void ConfigureFinance(ModelBuilder b)
    {
        b.Entity<Wallet>(e =>
        {
            e.HasIndex(w => w.UserId).IsUnique();
            e.Property(w => w.Currency).HasMaxLength(3);
            e.Property(w => w.CurrentBalance).HasColumnType("numeric(18,2)");
            e.Property(w => w.HoldBalance).HasColumnType("numeric(18,2)");
            e.Property(w => w.PendingBalance).HasColumnType("numeric(18,2)");
            e.Property(w => w.RequestedPayout).HasColumnType("numeric(18,2)");
            e.Property(w => w.TotalPaid).HasColumnType("numeric(18,2)");

            e.HasOne(w => w.User)
                .WithOne()
                .HasForeignKey<Wallet>(w => w.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<WalletTransaction>(e =>
        {
            e.HasIndex(t => t.TransactionNumber).IsUnique();
            e.HasIndex(t => new { t.WalletId, t.CreatedAt });
            e.Property(t => t.Amount).HasColumnType("numeric(18,2)");

            e.HasOne(t => t.Wallet)
                .WithMany(w => w.Transactions)
                .HasForeignKey(t => t.WalletId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(t => t.Campaign)
                .WithMany()
                .HasForeignKey(t => t.CampaignId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<BrandBillingProfile>(e =>
        {
            e.HasIndex(p => p.BrandProfileId).IsUnique();

            e.HasOne(p => p.BrandProfile)
                .WithOne()
                .HasForeignKey<BrandBillingProfile>(p => p.BrandProfileId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    // -------------------- Influencer Contracts --------------------
    private static void ConfigureInfluencerContracts(ModelBuilder b)
    {
        b.Entity<InfluencerContract>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Model).HasConversion<string>();
            e.Property(x => x.Status).HasConversion<string>();
            e.Property(x => x.CommissionRate).HasColumnType("decimal(10,4)");
            e.Property(x => x.MinimumRate).HasColumnType("decimal(18,2)");
            e.HasIndex(x => new { x.AgencyId, x.InfluencerProfileId }).IsUnique();
            e.HasOne(x => x.Agency).WithMany().HasForeignKey(x => x.AgencyId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.InfluencerProfile).WithMany().HasForeignKey(x => x.InfluencerProfileId).OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<ContractChangeRequest>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.NewModel).HasConversion<string>();
            e.Property(x => x.Status).HasConversion<string>();
            e.Property(x => x.NewCommissionRate).HasColumnType("decimal(10,4)");
            e.HasOne(x => x.Contract).WithMany(c => c.ChangeRequests).HasForeignKey(x => x.ContractId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.RequestedByUser).WithMany().HasForeignKey(x => x.RequestedByUserId).OnDelete(DeleteBehavior.Restrict);
        });
    }

    // -------------------- Seeds --------------------
    private static void SeedRoles(ModelBuilder b)
    {
        b.Entity<Role>().HasData(
            new Role { Id = RoleIds.Admin, Name = "Admin" },
            new Role { Id = RoleIds.Brand, Name = "Brand" },
            new Role { Id = RoleIds.Influencer, Name = "Influencer" },
            new Role { Id = RoleIds.Agency, Name = "Agency" }
        );
    }

    private static void SeedCategories(ModelBuilder b)
    {
        b.Entity<Category>().HasData(
            new Category { Id = Guid.Parse("11111111-1111-1111-1111-111111111111"), NameUz = "Layfstayl va Vloglar", NameRu = "Лайфстайл и Влоги", NameEn = "Lifestyle & Vlogs" },
            new Category { Id = Guid.Parse("22222222-2222-2222-2222-222222222222"), NameUz = "Kulgi va Ko'ngilochar", NameRu = "Юмор и Развлечения", NameEn = "Entertainment & Comedy" },
            new Category { Id = Guid.Parse("33333333-3333-3333-3333-333333333333"), NameUz = "Moda va Go'zallik", NameRu = "Мода и Красота", NameEn = "Fashion & Beauty" },
            new Category { Id = Guid.Parse("44444444-4444-4444-4444-444444444444"), NameUz = "Geyming va Kiber-sport", NameRu = "Гейминг и Киберспорт", NameEn = "Gaming & E-sports" },
            new Category { Id = Guid.Parse("55555555-5555-5555-5555-555555555555"), NameUz = "Texnologiya va IT", NameRu = "Технологии и IT", NameEn = "Technology & IT" },
            new Category { Id = Guid.Parse("66666666-6666-6666-6666-666666666666"), NameUz = "Pazandachilik va Oziq-ovqat", NameRu = "Кулинария и Еда", NameEn = "Food & Cooking" },
            new Category { Id = Guid.Parse("77777777-7777-7777-7777-777777777777"), NameUz = "Sport va Fitnes", NameRu = "Спорт и Фитнес", NameEn = "Sport & Fitness" },
            new Category { Id = Guid.Parse("88888888-8888-8888-8888-888888888888"), NameUz = "Sayohat", NameRu = "Путешествия", NameEn = "Travel" },
            new Category { Id = Guid.Parse("99999999-9999-9999-9999-999999999999"), NameUz = "Ta'lim va Biznes", NameRu = "Образование и Бизнес", NameEn = "Education & Business" },
            new Category { Id = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"), NameUz = "Avto-moto", NameRu = "Авто-мото", NameEn = "Automotive" },
            new Category { Id = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"), NameUz = "Oila va Bolalar", NameRu = "Семья и Дети", NameEn = "Family & Kids" },
            new Category { Id = Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc"), NameUz = "Musiqa va Raqs", NameRu = "Музыка и Танцы", NameEn = "Music & Dance" },
            new Category { Id = Guid.Parse("dddddddd-dddd-dddd-dddd-dddddddddddd"), NameUz = "San'at va Fotosurat", NameRu = "Искусство и Фотография", NameEn = "Art & Photography" },
            new Category { Id = Guid.Parse("eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee"), NameUz = "Sog'liq va Tibbiyot", NameRu = "Здоровье и Медицина", NameEn = "Health & Medicine" },
            new Category { Id = Guid.Parse("ffffffff-ffff-ffff-ffff-ffffffffffff"), NameUz = "Moliya va Kriptovalyuta", NameRu = "Финансы и Криптовалюта", NameEn = "Finance & Crypto" },
            new Category { Id = Guid.Parse("10000000-1000-1000-1000-100000000000"), NameUz = "Ko'chmas mulk va Interyer", NameRu = "Недвижимость и Интерьер", NameEn = "Real Estate & Interior" },
            new Category { Id = Guid.Parse("20000000-2000-2000-2000-200000000000"), NameUz = "Uy hayvonlari", NameRu = "Домашние животные", NameEn = "Pets & Animals" },
            new Category { Id = Guid.Parse("30000000-3000-3000-3000-300000000000"), NameUz = "Yangiliklar va Siyosat", NameRu = "Новости и Политика", NameEn = "News & Politics" },
            new Category { Id = Guid.Parse("40000000-4000-4000-4000-400000000000"), NameUz = "Qo'l mehnati", NameRu = "Рукоделие", NameEn = "DIY & Crafts" }
        );
    }
}
