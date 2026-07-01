using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PMS_Project.Models
{
    [Table("consultation_sessions")]
    public class ConsultationSession
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Column("customer_name")]
        public string CustomerName { get; set; } = "Khách vãng lai";

        [Column("pharmacist_id")]
        public int? PharmacistId { get; set; }

        [Column("status")]
        public string Status { get; set; } = "CHAT_WITH_AI";

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // Đảm bảo có thuộc tính này để ánh xạ trong DbContext
        public virtual ICollection<ConsultationMessage> Messages { get; set; } = new List<ConsultationMessage>();
    }
}