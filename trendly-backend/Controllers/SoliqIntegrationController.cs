using Microsoft.AspNetCore.Mvc;
using Trendly.Services;

namespace Trendly.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SoliqIntegrationController(ISoliqApiService soliqService) : ControllerBase
{
    /// <summary>
    /// Soliq tizimi bilan avtorizatsiyani (login/parol) test qilish
    /// </summary>
    [HttpGet("test-auth")]
    public async Task<IActionResult> TestAuth()
    {
        try
        {
            var token = await soliqService.GetTokenAsync();
            return Ok(new { Success = true, Message = "Avtorizatsiya muvaffaqiyatli!", Token = token });
        }
        catch (Exception ex)
        {
            return BadRequest(new { Success = false, Error = ex.Message });
        }
    }

    // ==========================================
    // CRT FAYLLAR UCHUN
    // ==========================================

    /// <summary>
    /// TEST: Test (crt) faylini olish
    /// URL: /emr-api/application/add/test
    /// </summary>
    [HttpPost("get-crt-test")]
    public async Task<IActionResult> GetCrtTest([FromBody] object additionalData)
    {
        try
        {
            // isTest = true
            var result = await soliqService.GetCrtFileAsync(true, additionalData);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { Error = ex.Message });
        }
    }

    /// <summary>
    /// BOEVOY: Boevoy (Production) (crt) faylini olish
    /// URL: /emr-api/application/add
    /// </summary>
    [HttpPost("get-crt-prod")]
    public async Task<IActionResult> GetCrtProd([FromBody] object additionalData)
    {
        try
        {
            // isTest = false
            var result = await soliqService.GetCrtFileAsync(false, additionalData);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { Error = ex.Message });
        }
    }

    // ==========================================
    // OFD GA CHEKLARNI YUBORISH UCHUN
    // ==========================================

    /// <summary>
    /// TEST: Test cheklarni OFDga yuborish
    /// URL: https://test.ofd.uz/emp/v3/receipt
    /// </summary>
    [HttpPost("send-receipt-test")]
    public async Task<IActionResult> SendReceiptTest([FromBody] object receiptData)
    {
        try
        {
            // isTest = true
            var result = await soliqService.SendReceiptToOfdAsync(true, receiptData);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { Error = ex.Message });
        }
    }

    /// <summary>
    /// BOEVOY: Boevoy (Production) cheklarni OFDga yuborish
    /// URL: https://emp.soliq.uz/emp/v3/receipt
    /// </summary>
    [HttpPost("send-receipt-prod")]
    public async Task<IActionResult> SendReceiptProd([FromBody] object receiptData)
    {
        try
        {
            // isTest = false
            var result = await soliqService.SendReceiptToOfdAsync(false, receiptData);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { Error = ex.Message });
        }
    }
}