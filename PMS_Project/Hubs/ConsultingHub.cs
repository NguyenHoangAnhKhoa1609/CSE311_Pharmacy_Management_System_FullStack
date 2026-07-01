using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using PMS_Project.Data;
using PMS_Project.Models;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace PMS_Project.Hubs
{
    // ĐÃ SỬA: Bỏ [Authorize] chặn cứng ở đây để khách vãng lai chưa đăng nhập ngoài trang chủ có thể kết nối WebSocket
    public class ConsultingHub : Hub
    {
        private readonly ApplicationDbContext _context;

        public ConsultingHub(ApplicationDbContext context)
        {
            _context = context;
        }

        // Chỉ có Dược sĩ đã đăng nhập mới được join vào panel tổng
        [Authorize(Roles = "PHARMACIST,ADMIN")]
        public async Task JoinPharmacistPanel()
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, "PHARMACISTS");
        }

        // Cả khách hàng và dược sĩ đều được phép vào phòng chat chung
        public async Task JoinRoom(string sessionId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, sessionId);

            if (int.TryParse(sessionId, out int id))
            {
                var history = await _context.ConsultationMessages
                    .Where(m => m.SessionId == id)
                    .OrderBy(m => m.CreatedAt)
                    .Select(m => new {
                        sender = m.Sender,
                        message = m.Message,
                        time = m.CreatedAt.ToString("HH:mm")
                    })
                    .ToListAsync();

                await Clients.Caller.SendAsync("LoadHistory", history);
            }
        }

        // Gửi tin nhắn real-time phối hợp
        public async Task SendMessageToRoom(string sessionId, string message)
        {
            if (!int.TryParse(sessionId, out int id)) return;

            // KIỂM TRA: Nếu Identity không có tên (Khách vãng lai) -> Ép gán nhãn vai trò CUSTOMER
            var role = Context.User?.FindFirst(ClaimTypes.Role)?.Value;
            var senderTag = "CUSTOMER";

            if (!string.IsNullOrEmpty(role) && role.ToUpper() == "PHARMACIST")
            {
                senderTag = "PHARMACIST";
            }

            var msg = new ConsultationMessage
            {
                SessionId = id,
                Sender = senderTag,
                Message = message,
                CreatedAt = DateTime.Now
            };

            _context.ConsultationMessages.Add(msg);
            await _context.SaveChangesAsync();

            await Clients.Group(sessionId).SendAsync(
                "ReceiveMessage", senderTag, message, msg.CreatedAt.ToString("HH:mm")
            );
        }

        [Authorize(Roles = "PHARMACIST,ADMIN")]
        public async Task CloseSession(string sessionId)
        {
            if (!int.TryParse(sessionId, out int id)) return;

            var session = await _context.ConsultationSessions.FindAsync(id);
            if (session == null) return;

            session.Status = "CLOSED";
            await _context.SaveChangesAsync();

            await Clients.Group(sessionId).SendAsync("SessionClosed");
            await Clients.Group("PHARMACISTS").SendAsync("SessionUpdated", sessionId, "CLOSED");
        }
    }
}