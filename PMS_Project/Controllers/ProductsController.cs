using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PMS_Project.Data;
using PMS_Project.Models;
using System.Security.Claims;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace PMS_Project.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ProductsController(ApplicationDbContext context) => _context = context;

        // 1. API Lấy danh sách sản phẩm theo danh mục (Dùng cho khách hàng)
        [HttpGet("category/{slug}")]
        public async Task<IActionResult> GetByCategory(
            string slug,
            [FromQuery] string? priceRange,
            [FromQuery] string? sort,
            [FromQuery] string? subCategory)
        {
            var categoryIdMap = new Dictionary<string, int> {
                { "thuoc", 1 }, { "thuc-pham-chuc-nang", 2 }, { "duoc-my-pham", 3 },
                { "thiet-bi-y-te", 4 }, { "cham-soc-ca-nhan", 5 }, { "me-va-be", 6 }, { "nhan-hang", 7 }
            };

            if (!categoryIdMap.TryGetValue(slug, out int catId)) return BadRequest("Danh mục không tồn tại");

            var query = _context.Products.Where(p => p.CategoryId == catId && p.StockQuantity > 0);

            // Lọc theo danh mục con
            if (!string.IsNullOrEmpty(subCategory))
            {
                query = query.Where(p => p.Name.Contains(subCategory));
            }

            // Lọc theo giá
            if (!string.IsNullOrEmpty(priceRange))
            {
                query = priceRange switch
                {
                    "duoi-100k" => query.Where(p => p.Price < 100000),
                    "100k-300k" => query.Where(p => p.Price >= 100000 && p.Price <= 300000),
                    "300k-500k" => query.Where(p => p.Price > 300000 && p.Price <= 500000),
                    "tren-500k" => query.Where(p => p.Price > 500000),
                    _ => query
                };
            }

            // Sắp xếp
            query = sort switch
            {
                "price_asc" => query.OrderBy(p => p.Price),
                "price_desc" => query.OrderByDescending(p => p.Price),
                _ => query.OrderByDescending(p => p.IsBestSeller)
            };

            var results = await query.Select(p => new {
                id = p.Id,
                name = p.Name,
                price = (double)(p.DiscountPrice ?? p.Price),
                imageUrl = p.ImageUrl,
                unit = p.Unit
            }).ToListAsync();

            return Ok(results);
        }

        // 2. API LẤY SẢN PHẨM FLASH SALE
        [HttpGet("flash-sale")]
        public async Task<IActionResult> GetFlashSales()
        {
            var currentTime = DateTime.Now;
            var products = await _context.Products
                .Where(p => p.IsFlashSale && p.StockQuantity > 0 && p.DiscountPrice != null
                            && p.FlashSaleStartTime <= currentTime && p.FlashSaleEndTime >= currentTime)
                .Select(p => new {
                    id = p.Id,
                    name = p.Name,
                    price = (double)p.Price,
                    discountPrice = (double)p.DiscountPrice!,
                    imageUrl = p.ImageUrl,
                    stockQuantity = p.StockQuantity,
                    secondsLeft = p.FlashSaleEndTime.HasValue ? (int)(p.FlashSaleEndTime.Value - currentTime).TotalSeconds : 0,
                    unit = p.Unit
                })
                .ToListAsync();
            return Ok(products);
        }

        // 3. API Tìm kiếm & Xem danh sách kho (Admin & Khách)
        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string? query, [FromQuery] int? categoryId)
        {
            var productQuery = _context.Products.AsQueryable();

            // Lọc theo từ khóa tìm kiếm
            if (!string.IsNullOrEmpty(query))
                productQuery = productQuery.Where(p => p.Name.Contains(query));

            // Lọc theo danh mục được chọn
            if (categoryId.HasValue)
                productQuery = productQuery.Where(p => p.CategoryId == categoryId.Value);

            var results = await productQuery.Select(p => new {
                p.Id,
                p.Name,

                p.CategoryId,
                p.Price,
                p.DiscountPrice,
                p.ImageUrl,
                p.IsFlashSale,
                p.Unit,
                categoryName = p.Category!.Name
            }).ToListAsync();

            return Ok(results);
        }

        // 4. API lấy chi tiết 1 sản phẩm (Đã loại bỏ Rating)
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var product = await _context.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null) return NotFound();

            return Ok(new
            {
                product.Id,
                product.Name,
                categoryName = product.Category?.Name,
                product.Price,
                product.DiscountPrice,
                product.Description,
                product.ImageUrl,
                product.StockQuantity,
                product.Unit,
                product.Brand,
                product.Origin,
                product.Packaging,
                product.Expiry
            });
        }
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

        // 5. ADMIN: THÊM MỚI SẢN PHẨM
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Product product)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            await LogActivity("CREATE", $"Thêm sản phẩm mới: {product.Name} (ID: {product.Id})");

            return Ok(new { message = "Thêm sản phẩm thành công!", data = product });
        }

        // 6. ADMIN: CẬP NHẬT THÔNG TIN THUỐC
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Product updatedProduct)
        {
            if (id != updatedProduct.Id) return BadRequest("ID không khớp.");
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var existing = await _context.Products.FindAsync(id);
            if (existing == null) return NotFound("Không tìm thấy sản phẩm.");

            int oldStock = existing.StockQuantity;

            existing.Name = updatedProduct.Name;
            existing.CategoryId = updatedProduct.CategoryId;
            existing.SubCategory = updatedProduct.SubCategory;
            existing.Price = updatedProduct.Price;
            existing.DiscountPrice = updatedProduct.DiscountPrice;
            existing.Unit = updatedProduct.Unit;
            existing.ImageUrl = updatedProduct.ImageUrl;
            existing.IsFlashSale = updatedProduct.IsFlashSale;
            existing.IsBestSeller = updatedProduct.IsBestSeller;
            existing.StockQuantity = updatedProduct.StockQuantity;
            existing.FlashSaleStartTime = updatedProduct.FlashSaleStartTime;
            existing.FlashSaleEndTime = updatedProduct.FlashSaleEndTime;
            existing.Brand = updatedProduct.Brand;
            existing.Origin = updatedProduct.Origin;
            existing.Packaging = updatedProduct.Packaging;
            existing.Expiry = updatedProduct.Expiry;
            existing.Description = updatedProduct.Description;

            await _context.SaveChangesAsync();

            int diff = existing.StockQuantity - oldStock;
            string stockNote = diff != 0 ? $", kho ({(diff > 0 ? "+" : "")}{diff})" : "";
            await LogActivity("UPDATE", $"Cập nhật sản phẩm: {existing.Name}{stockNote}");

            return Ok(new { message = "Cập nhật thành công!" });
        }

        // 7. ADMIN: XÓA SẢN PHẨM
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound("Sản phẩm không tồn tại.");

            string productName = product.Name;
            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            await LogActivity("DELETE", $"Xóa sản phẩm: {productName} (ID: {id})");

            return Ok(new { message = "Xóa thành công!" });
        }

        // 8. ADMIN: CẬP NHẬT RIÊNG CHƯƠNG TRÌNH FLASH SALE CHO SẢN PHẨM
        [HttpPut("{id}/flash-sale")]
        public async Task<IActionResult> UpdateFlashSale(int id, [FromBody] FlashSaleUpdateRequest dto)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound("Không tìm thấy sản phẩm thuốc.");

            product.IsFlashSale = dto.IsFlashSale;
            product.DiscountPrice = dto.IsFlashSale ? dto.DiscountPrice : null;
            product.FlashSaleStartTime = dto.IsFlashSale ? dto.FlashSaleStartTime : null;
            product.FlashSaleEndTime = dto.IsFlashSale ? dto.FlashSaleEndTime : null;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Cập nhật chương trình Flash Sale thành công!" });
        }
    }

    // Lớp DTO hứng dữ liệu gửi lên từ form cấu hình Admin
    public class FlashSaleUpdateRequest
    {
        public bool IsFlashSale { get; set; }
        public decimal? DiscountPrice { get; set; }
        public DateTime? FlashSaleStartTime { get; set; }
        public DateTime? FlashSaleEndTime { get; set; }
    }
}