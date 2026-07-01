using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PMS_Project.Models
{
    [Table("products")]
    public class Product
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Column("category_id")]
        public int? CategoryId { get; set; }

        [Column("name")]
        public string Name { get; set; } = null!;

        [Column("sub_category")]
        public string? SubCategory { get; set; }

        [Column("price", TypeName = "decimal(15,2)")]
        public decimal Price { get; set; }

        [Column("discount_price", TypeName = "decimal(15,2)")]
        public decimal? DiscountPrice { get; set; }

        [Column("unit")]
        public string? Unit { get; set; } // Ví dụ: Hộp, Vỉ, Tuýp

        [Column("image_url")]
        public string? ImageUrl { get; set; }

        [Column("is_flash_sale")]
        public bool IsFlashSale { get; set; }

        [Column("is_best_seller")]
        public bool IsBestSeller { get; set; }

        [Column("stock_quantity")]
        public int StockQuantity { get; set; }

        [Column("flash_sale_start")]
        public DateTime? FlashSaleStartTime { get; set; }

        [Column("flash_sale_end")]
        public DateTime? FlashSaleEndTime { get; set; }

        // Thông tin chi tiết thực tế
        [Column("brand")]
        public string? Brand { get; set; }

        [Column("origin")]
        public string? Origin { get; set; }

        [Column("packaging")]
        public string? Packaging { get; set; }

        [Column("expiry")]
        public string? Expiry { get; set; }

        [Column("description")]
        public string? Description { get; set; }

        [ForeignKey("CategoryId")]
        public virtual Category? Category { get; set; }
    }
}