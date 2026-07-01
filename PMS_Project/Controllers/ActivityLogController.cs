using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PMS_Project.Data;
using PMS_Project.Models;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace PMS_Project.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ActivityLogController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ActivityLogController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Lấy danh sách logs — có filter theo ngày và actionType
        [HttpGet]
        public async Task<IActionResult> GetLogs(
            [FromQuery] string? date,
            [FromQuery] string? actionType)
        {
            var query = _context.ActivityLogs.AsQueryable();

            if (!string.IsNullOrEmpty(date) && DateTime.TryParse(date, out var parsedDate))
            {
                query = query.Where(l => l.CreatedDate.Date == parsedDate.Date);
            }

            if (!string.IsNullOrEmpty(actionType) && actionType != "ALL")
            {
                query = query.Where(l => l.ActionType.ToUpper() == actionType.ToUpper());
            }

            var logs = await query
                .OrderByDescending(l => l.CreatedDate)
                .Take(100)
                .Select(l => new {
                    logId = l.LogId,
                    adminName = l.AdminName,
                    actionType = l.ActionType.ToUpper(),
                    description = l.Description,
                    ipAddress = l.IpAddress,
                    createdDate = l.CreatedDate.ToString("yyyy-MM-dd HH:mm:ss")
                })
                .ToListAsync();

            return Ok(logs);
        }

        // Thêm log mới — dùng nội bộ hoặc gọi từ các controller khác
        [HttpPost]
        public async Task<IActionResult> AddLog([FromBody] CreateLogDto dto)
        {
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "Unknown";

            var log = new ActivityLog
            {
                AdminId = dto.AdminId,
                AdminName = dto.AdminName ?? "Hệ thống",
                ActionType = dto.ActionType.ToUpper(),
                Description = dto.Description,
                IpAddress = ip,
                CreatedDate = DateTime.Now
            };

            _context.ActivityLogs.Add(log);
            await _context.SaveChangesAsync();

            return Ok(new { success = true, logId = log.LogId });
        }
    }

    public class CreateLogDto
    {
        public int? AdminId { get; set; }
        public string? AdminName { get; set; }
        public string ActionType { get; set; } = "";
        public string Description { get; set; } = "";
    }
}