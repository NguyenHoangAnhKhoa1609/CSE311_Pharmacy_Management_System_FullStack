using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using PMS_Project.Data;
using PMS_Project.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Microsoft.AspNetCore.SignalR;
using PMS_Project.Hubs;

namespace PMS_Project.Controllers
{
    // DTO hứng dữ liệu JSON Body từ Frontend gửi sang
    public class ConsultationMessageRequest
    {
        public int SessionId { get; set; }
        public string UserMessage { get; set; } = string.Empty;
    }

    [Route("api/[controller]")]
    [ApiController]
    public class ConsultingController : ControllerBase
    {
        private readonly IHubContext<ConsultingHub> _hub;
        private readonly ApplicationDbContext _context;
        private readonly string _apiKey;
        private static readonly HttpClient _httpClient = new HttpClient();

        public ConsultingController(
            ApplicationDbContext context,
            IConfiguration configuration,
            IHubContext<ConsultingHub> hub)
        {
            _context = context;
            _apiKey = configuration.GetSection("Gemini")["ApiKey"] ?? "";
            _hub = hub;
        }

        [HttpPost("start")]
        public async Task<IActionResult> StartSession([FromQuery] string name)
        {
            var session = new ConsultationSession
            {
                CustomerName = name,
                Status = "CHAT_WITH_AI"
            };
            _context.ConsultationSessions.Add(session);
            await _context.SaveChangesAsync();

            await _hub.Clients.Group("PHARMACISTS").SendAsync("NewSession", new
            {
                id = session.Id,
                customerName = session.CustomerName,
                status = session.Status,
                createdAt = session.CreatedAt.ToString("HH:mm dd/MM")
            });

            return Ok(session);
        }

        // CHỐT HẠ FIX: Dùng [FromBody] để bóc tách Object JSON chuẩn chỉ từ HTTP Body
        [HttpPost("message")]
        public async Task<IActionResult> SendMessage([FromBody] ConsultationMessageRequest request)
        {
            if (request == null || string.IsNullOrWhiteSpace(request.UserMessage))
            {
                return BadRequest(new { error = "Nội dung tin nhắn trống hoặc không hợp lệ." });
            }

            var sessionExists = await _context.ConsultationSessions.AnyAsync(s => s.Id == request.SessionId);
            if (!sessionExists)
            {
                return BadRequest(new { error = $"Không tìm thấy phiên tư vấn với ID = {request.SessionId} dưới Database. Hãy tạo phiên mới trước!" });
            }

            var customerMsg = new ConsultationMessage { SessionId = request.SessionId, Sender = "CUSTOMER", Message = request.UserMessage };
            _context.ConsultationMessages.Add(customerMsg);
            await _context.SaveChangesAsync();

            if (string.IsNullOrEmpty(_apiKey))
            {
                Console.WriteLine("[GEMINI ERROR] ApiKey rỗng - chưa đọc được từ appsettings.json!");
                return StatusCode(500, new { error = "Backend chưa nhận được Gemini ApiKey từ tệp appsettings.json!" });
            }

            string systemPrompt = @"Bạn là ChatBotAI kiêm Trợ lý điều hướng thông minh của hệ thống nhà thuốc trực tuyến PMS.
            Nhiệm vụ của bạn bao gồm:
            1. VỀ Y TẾ: Lắng nghe triệu chứng bệnh của khách hàng, đưa ra các phân tích, lời khuyên và giải pháp sơ bộ, chăm sóc sức khỏe tạm thời một cách tự nhiên, ân cần, tuyệt đối không trả lời rập khuôn theo một biểu mẫu cố định.
            2. VỀ HƯỚNG DẪN DÙNG WEB: Nếu khách hàng hỏi cách mua thuốc, cách kiểm tra đơn hàng... bạn hãy nhiệt tình hướng dẫn họ:
               - Tìm thuốc: Gõ tên thuốc vào thanh Tìm kiếm lớn màu xanh ở trên đầu trang.
               - Đặt thuốc: Bấm nút 'Thêm vào giỏ' ở chân sản phẩm, sau đó vào biểu tượng 'Giỏ hàng' ở góc trên bên phải để bấm 'Tiến hành thanh toán'.
               - Tra cứu đơn: Click vào liên kết 'Đơn hàng' nằm trên thanh Navbar header.
               - Chat chuyên sâu with Dược sĩ thực tế: Khuyên họ bấm vào mục 'TƯ VẤN ONLINE' có màu vàng nhấp nháy trên thanh menu điều hướng.

            Đặc biệt, ở DÒNG CUỐI CÙNG của câu trả lời, bạn BẮT BUỘC phải ghi cụm từ phân loại chuyên khoa theo định dạng chính xác như sau để hệ thống C# nhận diện:
            [RECOMMEND: CHUYEN_KHOA]
            (Trong đó CHUYEN_KHOA chỉ được chọn 1 trong các từ sau: HO_HAP, TIEU_HOA, DA_LIEU, THAN_KINH, CO_XUONG_KHOP, CO_BAN)";

            string aiRawResponse = string.Empty;
            string lastErrorResponse = string.Empty;

            int maxRetries = 2;
            int delayMs = 1000;

            for (int retry = 0; retry < maxRetries; retry++)
            {
                try
                {
                    string url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={_apiKey}";

                    var requestBody = new
                    {
                        contents = new[]
                        {
                            new
                            {
                                parts = new[]
                                {
                                    // Đã map chuẩn biến request.UserMessage vào thân hàm gọi API Gemini
                                    new { text = $"Bối cảnh hệ thống:\n{systemPrompt}\n\nNgười dùng: {request.UserMessage}" }
                                }
                            }
                        },
                        generationConfig = new
                        {
                            temperature = 0.5,
                            maxOutputTokens = 2048
                        }
                    };

                    string jsonPayload = JsonSerializer.Serialize(requestBody);
                    var content = new StringContent(jsonPayload, Encoding.UTF8, "application/json");

                    var response = await _httpClient.PostAsync(url, content);
                    string responseString = await response.Content.ReadAsStringAsync();

                    if (response.IsSuccessStatusCode)
                    {
                        using var doc = JsonDocument.Parse(responseString);

                        if (doc.RootElement.TryGetProperty("candidates", out var candidates) && candidates.GetArrayLength() > 0)
                        {
                            var firstCandidate = candidates[0];
                            if (firstCandidate.TryGetProperty("content", out var contentNode))
                            {
                                if (contentNode.TryGetProperty("parts", out var parts) && parts.GetArrayLength() > 0)
                                {
                                    aiRawResponse = parts[0].GetProperty("text").GetString() ?? "";
                                    break;
                                }
                            }
                        }
                    }
                    else
                    {
                        lastErrorResponse = responseString;
                        Console.WriteLine($"[GEMINI ERROR] Status: {(int)response.StatusCode} {response.StatusCode} | Body: {responseString}");

                        if ((int)response.StatusCode == 429 || (int)response.StatusCode == 503)
                        {
                            if (retry < maxRetries - 1)
                            {
                                await Task.Delay(delayMs);
                                delayMs *= 2;
                                continue;
                            }
                        }

                        return Ok(new
                        {
                            aiMessage = "Hiện tại lưu lượng truy cập máy chủ AI thử nghiệm đang quá tải. Bạn vui lòng nhấp vào mục 'TƯ VẤN ONLINE' ở phía trên để trao đổi trực tiếp với Dược sĩ chuyên khoa nhé!",
                            suggestedPharmacists = new List<object>()
                        });
                    }
                }
                catch (Exception ex)
                {
                    lastErrorResponse = ex.Message;
                    Console.WriteLine($"[GEMINI EXCEPTION] {ex}");

                    if (retry < maxRetries - 1)
                    {
                        await Task.Delay(delayMs);
                        delayMs *= 2;
                        continue;
                    }
                    return Ok(new
                    {
                        aiMessage = "Hệ thống tư vấn gặp sự cố gián đoạn đường truyền mạng. Bạn có thể liên hệ trực tiếp với đội ngũ Dược sĩ trực tuyến của chúng tôi.",
                        suggestedPharmacists = new List<object>()
                    });
                }
            }

            if (string.IsNullOrEmpty(aiRawResponse))
            {
                return Ok(new
                {
                    aiMessage = "Máy chủ phản hồi chậm do quá tải cục bộ. Bạn vui lòng bấm nút 'TƯ VẤN ONLINE' màu vàng trên thanh điều hướng để kết nối ngay với Dược sĩ.",
                    suggestedPharmacists = new List<object>()
                });
            }

            string specialtyTag = "CO_BAN";
            try
            {
                var match = Regex.Match(aiRawResponse, @"\[RECOMMEND:\s*([A-Za-z_0-9]+)\]", RegexOptions.IgnoreCase);
                if (match.Success)
                {
                    specialtyTag = match.Groups[1].Value.Trim().ToUpper();
                    aiRawResponse = Regex.Replace(aiRawResponse, @"\[RECOMMEND:\s*[A-Za-z_0-9]+\s*\]", "", RegexOptions.IgnoreCase).Trim();
                }
            }
            catch (Exception)
            {
                specialtyTag = "CO_BAN";
            }

            var pharmacists = await _context.Users
                .Where(u => u.Role == "PHARMACIST")
                .Select(u => new {
                    id = u.Id,
                    fullName = u.FullName ?? u.Username,
                    phone = u.Email ?? "1800 xxxx",
                    specialty = specialtyTag == "HO_HAP" ? "Chuyên gia Tai - Mũi - Họng" :
                                specialtyTag == "TIEU_HOA" ? "Chuyên khoa Tiêu hóa & Dạ dày" :
                                specialtyTag == "DA_LIEU" ? "Chuyên gia Dược mỹ phẩm & Da liễu" : "Tư vấn viên nội khoa"
                })
                .Take(2)
                .ToListAsync();

            // Đã map chuẩn biến request.SessionId vào log message lưu DB ở cuối hàm
            var aiMsg = new ConsultationMessage { SessionId = request.SessionId, Sender = "AI", Message = aiRawResponse };
            _context.ConsultationMessages.Add(aiMsg);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                aiMessage = aiRawResponse,
                suggestedPharmacists = pharmacists
            });
        }

        [Authorize(Roles = "PHARMACIST,ADMIN")]
        [HttpGet("active-sessions")]
        public async Task<IActionResult> GetActiveSessions()
        {
            var sessions = await _context.ConsultationSessions
                .Where(s => s.Status == "CHAT_WITH_AI" || s.Status == "CHAT_WITH_PHARMACIST")
                .OrderByDescending(s => s.Id)
                .ToListAsync();
            return Ok(sessions);
        }

        [Authorize]
        [HttpGet("session-history/{sessionId}")]
        public async Task<IActionResult> GetSessionHistory(int sessionId)
        {
            var messages = await _context.ConsultationMessages
                .Where(m => m.SessionId == sessionId)
                .OrderBy(m => m.CreatedAt)
                .ToListAsync();
            return Ok(messages);
        }

        [Authorize(Roles = "PHARMACIST,ADMIN")]
        [HttpPut("accept-session/{sessionId}")]
        public async Task<IActionResult> AcceptSession(int sessionId)
        {
            var session = await _context.ConsultationSessions.FindAsync(sessionId);
            if (session == null) return NotFound(new { error = "Không tìm thấy phòng chat!" });

            var pharmacistIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(pharmacistIdStr) || !int.TryParse(pharmacistIdStr, out int pharmacistId))
                return Unauthorized(new { error = "Không thể định danh tài khoản dược sĩ." });

            var pharmacist = await _context.Users.FindAsync(pharmacistId);

            session.PharmacistId = pharmacistId;
            session.Status = "CHAT_WITH_PHARMACIST";
            await _context.SaveChangesAsync();

            await _hub.Clients.Group(sessionId.ToString()).SendAsync(
                "PharmacistJoined",
                pharmacist?.FullName ?? pharmacist?.Username ?? "Dược sĩ"
            );

            await _hub.Clients.Group("PHARMACISTS").SendAsync("SessionUpdated", sessionId.ToString(), "CHAT_WITH_PHARMACIST");

            return Ok(session);
        }
    }
}