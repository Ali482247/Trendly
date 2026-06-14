namespace Trendly.Models;

public class Agency
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Website { get; set; }
    public string? Description { get; set; }
    public Guid? LogoFileId { get; set; }
    public AgencyPlan Plan { get; set; } = AgencyPlan.Free;

    // Legal info
    public string? LegalName { get; set; }
    public string? Inn { get; set; }
    public string? Kpp { get; set; }
    public string? Ogrn { get; set; }
    public string? LegalAddress { get; set; }
    public string? DirectorName { get; set; }
    public string? Phone { get; set; }

    // Banking
    public string? BankAccount { get; set; }
    public string? CorrespondentAccount { get; set; }
    public string? BankName { get; set; }
    public string? Bik { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public File? LogoFile { get; set; }
    public ICollection<AgencyMember> Members { get; set; } = new List<AgencyMember>();
    public ICollection<AgencyBrand> Brands { get; set; } = new List<AgencyBrand>();
    public ICollection<AgencyInvitation> Invitations { get; set; } = new List<AgencyInvitation>();
}

public class AgencyMember
{
    public Guid Id { get; set; }
    public Guid AgencyId { get; set; }
    public Guid UserId { get; set; }
    public AgencyMemberRole Role { get; set; } = AgencyMemberRole.Viewer;
    public Guid? InvitedByUserId { get; set; }

    // Permissions
    public bool CanManageFinances { get; set; } = true;
    public bool CanManageInfluencers { get; set; } = true;
    public bool CanManageCampaigns { get; set; } = true;
    public bool CanViewAnalytics { get; set; } = true;

    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;

    public Agency Agency { get; set; } = null!;
    public User User { get; set; } = null!;
    public User? InvitedByUser { get; set; }
}

public class AgencyBrand
{
    public Guid Id { get; set; }
    public Guid AgencyId { get; set; }
    public Guid BrandProfileId { get; set; }
    public DateTime LinkedAt { get; set; } = DateTime.UtcNow;

    public Agency Agency { get; set; } = null!;
    public BrandProfile BrandProfile { get; set; } = null!;
}

public class AgencyInvitation
{
    public Guid Id { get; set; }
    public Guid AgencyId { get; set; }
    public string Email { get; set; } = string.Empty;
    public AgencyMemberRole Role { get; set; } = AgencyMemberRole.Viewer;
    public InvitationStatus Status { get; set; } = InvitationStatus.Pending;
    public Guid? InvitedByUserId { get; set; }
    public DateTime ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Agency Agency { get; set; } = null!;
    public User? InvitedByUser { get; set; }
}
