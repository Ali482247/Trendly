namespace Trendly.Models;

public class SoliqApiSettings
{
    public string Login { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Inn { get; set; } = string.Empty;
    public string TxkmBaseUrl { get; set; } = string.Empty;
    public string OfdTestUrl { get; set; } = string.Empty;
    public string OfdProdUrl { get; set; } = string.Empty;
}

public record SoliqLoginRequest(string username, string password);
public record ApplicationAddRequest(string inn, object? additionalData = null);