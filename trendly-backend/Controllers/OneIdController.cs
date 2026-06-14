using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace Trendly.Controllers
{
    public class OneIdController : Controller
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;

        // OneID ma'lumotlari
        private readonly string? _clientId;
        private readonly string? _clientSecret;
        private readonly string? _redirectUri;

        // OneID endpoint'lari
        private readonly string _authUrl = "https://sso.egov.uz/sso/oauth/Authorization.do";
        private readonly string _tokenUrl = "https://sso.egov.uz/sso/oauth/Authorization.do";
        private readonly string _userInfoUrl = "https://sso.egov.uz/sso/oauth/Authorization.do";

        public OneIdController(IHttpClientFactory httpClientFactory, IConfiguration configuration)
        {
            _httpClientFactory = httpClientFactory;
            _configuration = configuration;

            _clientId = _configuration["OneId:ClientId"];
            _clientSecret = _configuration["OneId:ClientSecret"];
            _redirectUri = _configuration["OneId:RedirectUri"];
        }

        /// <summary>
        /// 1-Qadam: Foydalanuvchini OneID tizimiga login qilish uchun yo'naltirish
        /// API ni chaqirish uchun manzil: /OneId/Login
        /// </summary>
        [HttpGet("OneId/Login")]
        public IActionResult Login()
        {
            if (!TryGetOneIdOptions(out var clientId, out _, out var redirectUri))
                return Problem("oneid.configuration_missing", statusCode: 500);

            var url = $"{_authUrl}?response_type=one_code&client_id={clientId}&redirect_uri={redirectUri}&scope=oneID";
            return Redirect(url);
        }

        /// <summary>
        /// 2- va 3-Qadam: OneID dan qaytgan kodni qabul qilish (Webhook)
        /// Manzil: /oneidwebhook
        /// </summary>
        [HttpGet("oneidwebhook")]
        public async Task<IActionResult> Callback([FromQuery(Name = "code")] string code)
        {
            if (string.IsNullOrEmpty(code))
            {
                return BadRequest("OneID dan avtorizatsiya kodi (code) kelmadi.");
            }

            if (!TryGetOneIdOptions(out var clientId, out var clientSecret, out var redirectUri))
                return Problem("oneid.configuration_missing", statusCode: 500);

            var httpClient = _httpClientFactory.CreateClient();

            // --- 2-QADAM: Kodni Access Token'ga almashtirish ---
            var tokenParams = new Dictionary<string, string>
            {
                { "grant_type", "one_authorization_code" },
                { "client_id", clientId },
                { "client_secret", clientSecret },
                { "code", code },
                { "redirect_uri", redirectUri }
            };

            var tokenContent = new FormUrlEncodedContent(tokenParams);
            var tokenResponse = await httpClient.PostAsync(_tokenUrl, tokenContent);

            if (!tokenResponse.IsSuccessStatusCode)
            {
                var errorMsg = await tokenResponse.Content.ReadAsStringAsync();
                return BadRequest($"OneID dan tokenni olishda xatolik yuz berdi: {errorMsg}");
            }

            var tokenJson = await tokenResponse.Content.ReadAsStringAsync();
            var tokenData = JsonSerializer.Deserialize<JsonElement>(tokenJson);

            // JSON ichidan access_token ni ajratib olamiz
            if (!tokenData.TryGetProperty("access_token", out var accessTokenElement))
            {
                return BadRequest("OneID javob qaytardi, lekin Access token topilmadi.");
            }

            var accessToken = accessTokenElement.GetString();
            if (string.IsNullOrWhiteSpace(accessToken))
            {
                return BadRequest("OneID javob qaytardi, lekin Access token bo'sh.");
            }

            // --- 3-QADAM: Token yordamida foydalanuvchi ma'lumotlarini olish ---
            var userParams = new Dictionary<string, string>
            {
                { "grant_type", "one_access_token_identify" },
                { "client_id", clientId },
                { "client_secret", clientSecret },
                { "access_token", accessToken }
            };

            var userContent = new FormUrlEncodedContent(userParams);
            var userResponse = await httpClient.PostAsync(_userInfoUrl, userContent);

            if (!userResponse.IsSuccessStatusCode)
            {
                return BadRequest("Foydalanuvchi ma'lumotlarini yuklashda xato.");
            }

            // userJson ichida JSHSHIR (PINFL), ism, familiya kabi ma'lumotlar keladi
            var userJson = await userResponse.Content.ReadAsStringAsync();

            // XULOSA: Bu yerdan so'ng siz userJson ni deserialize qilib (masalan C# class'ga o'girib),
            // o'z bazangizdan qidirasiz va Claim yordamida Cookie/JWT token berasiz.

            return Ok(userJson); // Natijani to'g'ridan-to'g'ri brauzerga chiqarish (Test uchun)
        }

        private bool TryGetOneIdOptions(
            out string clientId,
            out string clientSecret,
            out string redirectUri)
        {
            clientId = _clientId ?? string.Empty;
            clientSecret = _clientSecret ?? string.Empty;
            redirectUri = _redirectUri ?? string.Empty;

            return !string.IsNullOrWhiteSpace(clientId)
                && !string.IsNullOrWhiteSpace(clientSecret)
                && !string.IsNullOrWhiteSpace(redirectUri);
        }
    }
}
