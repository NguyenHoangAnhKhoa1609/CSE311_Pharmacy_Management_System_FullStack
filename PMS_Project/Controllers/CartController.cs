using Microsoft.AspNetCore.Mvc;
using PMS_Project.Data;
using PMS_Project.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace PMS_Project.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CartController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CartController(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. API: THÊM SẢN PHẨM VÀO GIỎ HÀNG
        [HttpPost("add")]
        public async Task<IActionResult> AddToCart([FromBody] CartItemRequest dto)
        {
            if (dto == null) return BadRequest(new { message = "Dữ liệu không hợp lệ!" });
            if (dto.UserId <= 0) return BadRequest(new { message = "Vui lòng đăng nhập!" });

            var cart = await _context.Carts.FirstOrDefaultAsync(c => c.UserId == dto.UserId);
            if (cart == null)
            {
                cart = new Cart { UserId = dto.UserId, CreatedAt = DateTime.Now, UpdatedAt = DateTime.Now };
                _context.Carts.Add(cart);
                await _context.SaveChangesAsync();
            }

            var existingItem = await _context.CartItems
                .FirstOrDefaultAsync(c => c.ProductId == dto.ProductId && c.CartId == cart.Id);

            if (existingItem != null)
            {
                existingItem.Quantity += dto.Quantity;
                _context.CartItems.Update(existingItem);
            }
            else
            {
                _context.CartItems.Add(new CartItem { CartId = cart.Id, ProductId = dto.ProductId, Quantity = dto.Quantity });
            }

            cart.UpdatedAt = DateTime.Now;
            _context.Carts.Update(cart);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Thêm vào giỏ hàng thành công!" });
        }

        // 2. API: LẤY SỐ LƯỢNG ICON GIỎ HÀNG
        [HttpGet("count/{userId}")]
        public async Task<IActionResult> GetCartCount(int userId)
        {
            var cart = await _context.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null) return Ok(0);
            var count = await _context.CartItems.Where(c => c.CartId == cart.Id).SumAsync(c => c.Quantity);
            return Ok(count);
        }

        // 3. API: LẤY TOÀN BỘ DANH SÁCH THUỐC TRONG GIỎ
        [HttpGet("{userId}")]
        public async Task<IActionResult> GetCartItems(int userId)
        {
            var cart = await _context.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null) return Ok(new List<object>());

            var items = await _context.CartItems
                .Where(c => c.CartId == cart.Id)
                .Include(c => c.Product)
                .Select(c => new {
                    id = c.Id,
                    productId = c.ProductId,
                    quantity = c.Quantity,
                    name = c.Product != null ? c.Product.Name : "",
                    price = c.Product != null ? (c.Product.DiscountPrice ?? c.Product.Price) : 0,
                    imageUrl = c.Product != null ? c.Product.ImageUrl : "",
                    unit = c.Product != null ? c.Product.Unit : "Hộp"
                }).ToListAsync();
            return Ok(items);
        }

        // 4. API: CẬP NHẬT SỐ LƯỢNG TINH CHỈNH
        [HttpPut("update/{id}")]
        public async Task<IActionResult> UpdateCartItem(int id, [FromBody] CartItemUpdateDto updatedData)
        {
            var cartItem = await _context.CartItems.FindAsync(id);
            if (cartItem == null) return NotFound(new { message = "Không tìm thấy!" });
            cartItem.Quantity = updatedData.Quantity;
            _context.CartItems.Update(cartItem);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Cập nhật thành công!" });
        }

        // 5. API: XÓA SẢN PHẨM KHỎI GIỎ
        [HttpDelete("delete/{id}")]
        public async Task<IActionResult> DeleteCartItem(int id)
        {
            var cartItem = await _context.CartItems.FindAsync(id);
            if (cartItem == null) return NotFound(new { message = "Sản phẩm không có!" });
            _context.CartItems.Remove(cartItem);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Xóa thành công!" });
        }

        // 6. API MỚI: DỌN SẠCH GIỎ HÀNG SAU KHI ĐẶT HÀNG
        [HttpDelete("clear/{userId}")]
        public async Task<IActionResult> ClearCart(int userId)
        {
            var cart = await _context.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null) return NotFound();

            var items = await _context.CartItems.Where(c => c.CartId == cart.Id).ToListAsync();
            _context.CartItems.RemoveRange(items);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã dọn sạch giỏ hàng!" });
        }
    }

    public class CartItemRequest
    {
        public int UserId { get; set; }
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }

    public class CartItemUpdateDto
    {
        public int Quantity { get; set; }
    }
}