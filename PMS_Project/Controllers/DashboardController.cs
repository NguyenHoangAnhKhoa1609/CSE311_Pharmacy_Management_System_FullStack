using Microsoft.AspNetCore.Mvc;
using PMS_Project.Data;
using System.Linq;

namespace PMS_Project.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public DashboardController(ApplicationDbContext context) => _context = context;

        [HttpGet("stats")]
        public IActionResult GetStats()
        {
            var totalRevenue = _context.Orders.Where(o => o.Status == "COMPLETED").Sum(o => o.TotalAmount);
            return Ok(new
            {
                revenue = totalRevenue.ToString("N0") + "đ",
                orders = _context.Orders.Count(),
                users = _context.Users.Count(),
                lowStock = _context.Products.Count(p => p.StockQuantity < 10)
            });
        }
    }
}