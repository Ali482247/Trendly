namespace Trendly.Models;

public class BrandBillingProfile
{
    public Guid Id { get; set; }
    public Guid BrandProfileId { get; set; }

    public string CompanyName { get; set; } = string.Empty;
    public string Inn { get; set; } = string.Empty;
    public string? Kpp { get; set; }
    public string? Ogrn { get; set; }
    public string LegalAddress { get; set; } = string.Empty;

    public string BankName { get; set; } = string.Empty;
    public string Bik { get; set; } = string.Empty;
    public string CorrespondentAccount { get; set; } = string.Empty;
    public string SettlementAccount { get; set; } = string.Empty;

    public string ContactPerson { get; set; } = string.Empty;
    public string Position { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;

    public List<string> DocumentUrls { get; set; } = new();
    public bool IsDataAccurate { get; set; }
    public bool TermsAccepted { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public BrandProfile BrandProfile { get; set; } = null!;
}
