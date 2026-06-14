namespace Trendly.Contracts.Brands;

public record BrandBillingProfileDto
{
    public string CompanyName { get; init; } = string.Empty;
    public string Inn { get; init; } = string.Empty;
    public string? Kpp { get; init; }
    public string? Ogrn { get; init; }
    public string LegalAddress { get; init; } = string.Empty;
    public string BankName { get; init; } = string.Empty;
    public string Bik { get; init; } = string.Empty;
    public string CorrespondentAccount { get; init; } = string.Empty;
    public string SettlementAccount { get; init; } = string.Empty;
    public string ContactPerson { get; init; } = string.Empty;
    public string Position { get; init; } = string.Empty;
    public string Email { get; init; } = string.Empty;
    public string Phone { get; init; } = string.Empty;
    public IReadOnlyList<string> DocumentUrls { get; init; } = Array.Empty<string>();
    public bool IsDataAccurate { get; init; }
    public bool TermsAccepted { get; init; }
}
