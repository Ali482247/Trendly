namespace Trendly.Contracts.Agency;

public record AgencyDto
{
    public Guid Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string? Website { get; init; }
    public string? Description { get; init; }
    public string? LogoUrl { get; init; }
    public string Plan { get; init; } = string.Empty;
    public int MemberCount { get; init; }
    public int BrandCount { get; init; }

    // Legal info
    public string? LegalName { get; init; }
    public string? Inn { get; init; }
    public string? Kpp { get; init; }
    public string? Ogrn { get; init; }
    public string? LegalAddress { get; init; }
    public string? DirectorName { get; init; }
    public string? Phone { get; init; }

    // Banking
    public string? BankAccount { get; init; }
    public string? CorrespondentAccount { get; init; }
    public string? BankName { get; init; }
    public string? Bik { get; init; }

    public DateTime CreatedAt { get; init; }
}

public record AgencyMemberDto
{
    public Guid Id { get; init; }
    public Guid? UserId { get; init; }
    public string FullName { get; init; } = string.Empty;
    public string Email { get; init; } = string.Empty;
    public string? AvatarUrl { get; init; }
    public string Role { get; init; } = string.Empty;
    public string Rights { get; init; } = "Full";
    public string Status { get; init; } = "Active";
    public string? InvitedByName { get; init; }
    public bool CanManageFinances { get; init; } = true;
    public bool CanManageInfluencers { get; init; } = true;
    public bool CanManageCampaigns { get; init; } = true;
    public bool CanViewAnalytics { get; init; } = true;
    public DateTime CreatedAt { get; init; }
}

public record UpdateMemberPermissionsRequest
{
    public bool CanManageFinances { get; init; }
    public bool CanManageInfluencers { get; init; }
    public bool CanManageCampaigns { get; init; }
    public bool CanViewAnalytics { get; init; }
}

public record UserLookupDto
{
    public Guid Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Email { get; init; } = string.Empty;
    public string? AvatarUrl { get; init; }
    public string? CompanyName { get; init; }
    public bool IsVerified { get; init; }
}

public record AgencyInvitationDto
{
    public Guid Id { get; init; }
    public string Email { get; init; } = string.Empty;
    public string Role { get; init; } = string.Empty;
    public string Status { get; init; } = string.Empty;
    public DateTime ExpiresAt { get; init; }
    public DateTime CreatedAt { get; init; }
}

public record CreateAgencyRequest
{
    public string Name { get; init; } = string.Empty;
    public string? Website { get; init; }
    public string? Description { get; init; }
    public Guid? LogoFileId { get; init; }

    // Legal info
    public string? LegalName { get; init; }
    public string? Inn { get; init; }
    public string? Kpp { get; init; }
    public string? Ogrn { get; init; }
    public string? LegalAddress { get; init; }
    public string? DirectorName { get; init; }
    public string? Phone { get; init; }

    // Banking
    public string? BankAccount { get; init; }
    public string? CorrespondentAccount { get; init; }
    public string? BankName { get; init; }
    public string? Bik { get; init; }
}

public record UpdateAgencyRequest
{
    public string? Name { get; init; }
    public string? Website { get; init; }
    public string? Description { get; init; }
    public Guid? LogoFileId { get; init; }

    // Legal info
    public string? LegalName { get; init; }
    public string? Inn { get; init; }
    public string? Kpp { get; init; }
    public string? Ogrn { get; init; }
    public string? LegalAddress { get; init; }
    public string? DirectorName { get; init; }
    public string? Phone { get; init; }

    // Banking
    public string? BankAccount { get; init; }
    public string? CorrespondentAccount { get; init; }
    public string? BankName { get; init; }
    public string? Bik { get; init; }
}

public record InviteMemberRequest
{
    public string Email { get; init; } = string.Empty;
    public string Role { get; init; } = "Member";
}

public record UpdateMemberRoleRequest
{
    public string Role { get; init; } = string.Empty;
}

public record AgencyStatsDto
{
    public int TotalCampaigns { get; init; }
    public int ActiveInfluencers { get; init; }
    public decimal TotalSpent { get; init; }
    public int ContentPublished { get; init; }
}
