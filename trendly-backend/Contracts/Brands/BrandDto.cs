using Trendly.Models;

namespace Trendly.Contracts.Brands;

public record BrandDto
{
    public Guid Id { get; init; }
    public string BrandName { get; init; } = string.Empty;
    public BrandAccountType AccountType { get; init; }
    public string? ProfilePictureUrl { get; init; }
    public DateTime CreatedAt { get; init; }
}

public record BrandMemberDto
{
    public Guid Id { get; init; }
    public Guid UserId { get; init; }
    public string FullName { get; init; } = string.Empty;
    public string? Email { get; init; }
    public BrandMemberRole Role { get; init; }
    public DateTime JoinedAt { get; init; }
    public DateTime? LeftAt { get; init; }
}

public record UpdateBrandRequest
{
    public string? BrandName { get; init; }
    public BrandAccountType? AccountType { get; init; }
    public Guid? ProfilePictureFileId { get; init; }
}

public record UpdateMemberRoleRequest
{
    public BrandMemberRole Role { get; init; }
}

public record CreateInvitationRequest
{
    public string Email { get; init; } = string.Empty;
    public BrandMemberRole Role { get; init; } = BrandMemberRole.Member;
}

public record BrandInvitationDto
{
    public Guid Id { get; init; }
    public Guid BrandProfileId { get; init; }
    public string BrandName { get; init; } = string.Empty;
    public string Email { get; init; } = string.Empty;
    public BrandMemberRole Role { get; init; }
    public InvitationStatus Status { get; init; }
    public DateTime ExpiresAt { get; init; }
    public DateTime CreatedAt { get; init; }
    /// <summary>Only included when server just created the invite (so the owner can share the link once).</summary>
    public string? Token { get; init; }
}

public record AcceptInvitationRequest
{
    public string Token { get; init; } = string.Empty;
}
