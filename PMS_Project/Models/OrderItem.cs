using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PMS_Project.Models
{
    [Table("order_items")] // Khớp chính xác với tên bảng order_items dưới SQL
    public class OrderItem // ĐÃ SỬA: Đổi từ OrderDetail thành OrderItem để đồng bộ với Controller và ApplicationDbContext
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Column("order_id")]
        public int OrderId { get; set; }

        [Column("product_id")]
        public int ProductId { get; set; }

        [Column("quantity")]
        public int Quantity { get; set; }

        [Column("price_at_purchase", TypeName = "decimal(15,2)")]
        public decimal PriceAtPurchase { get; set; } // ĐÃ SỬA: Khớp khít trường PriceAtPurchase trong Controller

        [ForeignKey("OrderId")]
        public virtual Order? Order { get; set; }

        [ForeignKey("ProductId")]
        public virtual Product? Product { get; set; }
    }
}