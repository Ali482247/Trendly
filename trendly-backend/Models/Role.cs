namespace Trendly.Models;

public class Role
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;

    public ICollection<User> Users { get; set; } = new List<User>();
}

public static class RoleIds
{
    public static readonly Guid Admin = Guid.Parse("11111111-1111-1111-1111-000000000001");
    public static readonly Guid Brand = Guid.Parse("11111111-1111-1111-1111-000000000002");
    public static readonly Guid Influencer = Guid.Parse("11111111-1111-1111-1111-000000000003");
    public static readonly Guid Agency = Guid.Parse("11111111-1111-1111-1111-000000000004");
}
