using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;
using Trendly.Models;

namespace Trendly.Services;

public interface ISoliqApiService
{
    // Yangi qo'shilgan metod
    Task<string> GetTokenAsync();

    Task<string> GetCrtFileAsync(bool isTest, object additionalData);
    Task<string> SendReceiptToOfdAsync(bool isTest, object receiptData);
}

public class SoliqApiService(HttpClient httpClient, IOptions<SoliqApiSettings> options) : ISoliqApiService
{
    private readonly SoliqApiSettings _settings = options.Value;

    // Endi bu metod ochiq (public) va bevosita chaqirish mumkin
    public async Task<string> GetTokenAsync()
    {
        var loginUrl = $"{_settings.TxkmBaseUrl}/auth/login";
        var loginData = new SoliqLoginRequest(_settings.Login, _settings.Password);

        var jsonContent = new StringContent(JsonSerializer.Serialize(loginData), Encoding.UTF8, "application/json");

        var response = await httpClient.PostAsync(loginUrl, jsonContent);
        response.EnsureSuccessStatusCode();

        var responseString = await response.Content.ReadAsStringAsync();

        using var jsonDoc = JsonDocument.Parse(responseString);
        var token = jsonDoc.RootElement.GetProperty("body").GetProperty("token").GetString();

        return token ?? throw new Exception("Token olinmadi!");
    }

    public async Task<string> GetCrtFileAsync(bool isTest, object additionalData)
    {
        var token = await GetTokenAsync(); // Yangilangan nom bilan chaqiriladi
        httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var endpoint = isTest ? "/emr-api/application/add/test" : "/emr-api/application/add";
        var url = $"{_settings.TxkmBaseUrl}{endpoint}";

        var requestBody = new ApplicationAddRequest(_settings.Inn, additionalData);
        var jsonContent = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");

        var response = await httpClient.PostAsync(url, jsonContent);
        response.EnsureSuccessStatusCode();

        return await response.Content.ReadAsStringAsync();
    }

    public async Task<string> SendReceiptToOfdAsync(bool isTest, object receiptData)
    {
        var token = await GetTokenAsync(); // Yangilangan nom bilan chaqiriladi
        httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var url = isTest ? _settings.OfdTestUrl : _settings.OfdProdUrl;

        var jsonContent = new StringContent(JsonSerializer.Serialize(receiptData), Encoding.UTF8, "application/json");

        var response = await httpClient.PostAsync(url, jsonContent);
        response.EnsureSuccessStatusCode();

        return await response.Content.ReadAsStringAsync();
    }
}