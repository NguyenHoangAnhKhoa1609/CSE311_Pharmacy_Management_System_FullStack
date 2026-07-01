using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PMS_Project.Data;
using System.Linq;
using System.Threading.Tasks;

namespace PMS_Project.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public UserController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/User/all
        [HttpGet("all")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.Users
                .Select(u => new
                {
                    id = "USR" + u.Id.ToString("D3"),
                    fullName = u.FullName, // Frontend dùng fullName
                    email = u.Email ?? "Chưa có",
                    phone = u.PhoneNumber ?? "Chưa cập nhật",
                    role = u.Role != null ? u.Role.ToLower() : "customer",
                    status = u.Status != null ? u.Status.ToUpper() : "ACTIVE", // Đảm bảo đồng nhất hoa
                    joinDate = u.CreatedAt.ToString("dd/MM/yyyy"),
                    totalOrders = _context.Orders.Count(o => o.UserId == u.Id)
                })
                .ToListAsync();

            return Ok(users);
        }

        // PUT: api/User/status/{id}?status=active
        [HttpPut("status/{id}")]
        public async Task<IActionResult> UpdateStatus(string id, [FromQuery] string status)
        {
            // Bóc tách số từ USR001 -> 1
            int numericId = int.Parse(id.Replace("USR", ""));

            var user = await _context.Users.FindAsync(numericId);
            if (user == null) return NotFound(new { message = "Không tìm thấy user" });

            user.Status = status.ToUpper();
            await _context.SaveChangesAsync();
            return Ok(new { message = "Cập nhật thành công" });
        }
    }
}