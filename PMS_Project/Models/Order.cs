using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PMS_Project.Models
{
    [Table("orders")]
    public class Order
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Column("user_id")]
        public int? UserId { get; set; }

        [Column("full_name")]
        public string CustomerName { get; set; } = null!;

        [Column("phone")]
        public string PhoneNumber { get; set; } = null!;

        [Column("shipping_address")]
        public string Address { get; set; } = null!;

        [Column("note")]
        public string? Note { get; set; }

        [Column("total_amount", TypeName = "decimal(15,2)")]
        public decimal TotalAmount { get; set; }

        [Column("status")]
        public string Status { get; set; } = "PENDING";

        [Column("payment_method")]
        public string PaymentMethod { get; set; } = "CASH";

        [Column("order_date")]
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // BỔ SUNG: Thuộc tính điều hướng để EF Core nhận diện quan hệ 1-nhiều
        [InverseProperty("Order")]
        public virtual ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    }
}