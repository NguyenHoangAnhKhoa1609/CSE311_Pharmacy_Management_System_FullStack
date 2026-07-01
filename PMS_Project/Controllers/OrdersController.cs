using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PMS_Project.Data;
using PMS_Project.Models;
using System.Security.Claims;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace PMS_Project.Controllers
{
    // 1. DTO nằm ngoài class Controller là ĐÚNG, nhưng phải nằm trong Namespace
    public class CheckoutDto
    {
        public int UserId { get; set; }
        public string CustomerName { get; set; } = null!;
        public string PhoneNumber { get; set; } = null!;
        public string Address { get; set; } = null!;
        public string PaymentMethod { get; set; } = null!;
        public decimal TotalAmount { get; set; }
    }

    [Route("api/[controller]")]
    [ApiController]
    public class OrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public OrdersController(ApplicationDbContext context) => _context = context;
        private async Task LogActivity(string actionType, string description)
        {
            var adminIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var adminNameClaim = User.FindFirst(ClaimTypes.Name)?.Value;

            var log = new ActivityLog
            {
                AdminId = int.TryParse(adminIdClaim, out var aid) ? aid : null,
                AdminName = adminNameClaim ?? "Hệ thống",
                ActionType = actionType,
                Description = description,
                IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "Unknown",
                CreatedDate = DateTime.Now
            };
            _context.ActivityLogs.Add(log);
            await _context.SaveChangesAsync();
        }

        // 2. Hàm CreateOrder PHẢI nằm TRONG class OrdersController
        [HttpPost("create")]
        public async Task<IActionResult> CreateOrder([FromBody] CheckoutDto dto)
        {
            try
            {
                var order = new Order
                {
                    UserId = dto.UserId,
                    CustomerName = dto.CustomerName,
                    PhoneNumber = dto.PhoneNumber,
                    Address = dto.Address,
                    TotalAmount = dto.TotalAmount,
                    PaymentMethod = dto.PaymentMethod,
                    Status = "PENDING",
                    CreatedAt = DateTime.Now
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();
                return Ok(new
                {
                    success = true,
                    orderId = order.Id,
                    createdAt = order.CreatedAt.ToString("HH:mm - dd/MM/yyyy")
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAllOrders()
        {
            var allOrders = await _context.Orders
                .OrderByDescending(o => o.CreatedAt)
                .Select(o => new {
                    id = o.Id,
                    customer = o.CustomerName,
                    phone = o.PhoneNumber,
                    address = o.Address,
                    total = (double)o.TotalAmount,
                    payment = o.PaymentMethod.ToLower(),
                    status = o.Status.ToUpper(),
                    time = o.CreatedAt.ToString("HH:mm - dd/MM/yyyy"),
                    items = _context.OrderItems.Where(od => od.OrderId == o.Id)
                        .Select(od => new { name = od.Product.Name, quantity = od.Quantity, price = (double)od.PriceAtPurchase })
                        .ToList()
                }).ToListAsync();
            return Ok(allOrders);
        }

        [HttpPut("update-status/{id}")]
        public async Task<IActionResult> UpdateOrderStatus(int id, [FromQuery] string status)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null) return NotFound();

            string oldStatus = order.Status;
            order.Status = status.ToUpper();
            await _context.SaveChangesAsync();

            await LogActivity("UPDATE", $"Cập nhật trạng thái đơn hàng #{id}: {oldStatus} → {order.Status}");

            return Ok();
        }

        [HttpGet("revenue-report")]
        public async Task<IActionResult> GetRevenueReport()
        {
            var completedOrders = await _context.Orders
                .Where(o => o.Status == "COMPLETED")
                .OrderByDescending(o => o.CreatedAt)
                .Select(o => new {
                    time = o.CreatedAt.ToString("dd/MM"),
                    total = (double)o.TotalAmount
                })
                .ToListAsync();

            double totalRevenue = completedOrders.Sum(o => o.total);
            int count = completedOrders.Count;

            return Ok(new
            {
                totalRevenue = totalRevenue,
                totalOrdersCount = count,
                averageOrderValue = count > 0 ? totalRevenue / count : 0,
                orders = completedOrders
            });
        }
        // 6. API: LẤY DANH SÁCH ĐƠN HÀNG CỦA USER
        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetOrdersByUser(int userId)
        {
            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.CreatedAt)
                .Select(o => new {
                    id = o.Id,
                    date = o.CreatedAt,
                    total = (double)o.TotalAmount,
                    status = o.Status.ToUpper(),
                    // Nối tên sản phẩm hoặc ghi chú để hiển thị ở mục "Sản phẩm"
                    items = "Đơn hàng thuốc"
                })
                .ToListAsync();

            return Ok(orders);
        }
        [HttpGet("detail/{orderId}")]
        public async Task<IActionResult> GetOrderDetail(int orderId)
        {
            var order = await _context.Orders
                .Where(o => o.Id == orderId)
                .Select(o => new {
                    id = o.Id,
                    customerName = o.CustomerName,
                    phoneNumber = o.PhoneNumber,
                    address = o.Address,
                    paymentMethod = o.PaymentMethod,
                    status = o.Status,
                    totalAmount = (double)o.TotalAmount,
                    createdAt = o.CreatedAt.ToString("HH:mm - dd/MM/yyyy"),
                    items = _context.OrderItems
                        .Where(oi => oi.OrderId == o.Id)
                        .Select(oi => new {
                            name = oi.Product.Name,
                            quantity = oi.Quantity,
                            price = (double)oi.PriceAtPurchase,
                            unit = oi.Product.Unit
                        }).ToList()
                })
                .FirstOrDefaultAsync();

            if (order == null) return NotFound();
            return Ok(order);
        }
    }
}