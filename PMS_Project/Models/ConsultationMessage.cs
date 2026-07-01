using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PMS_Project.Models
{
    [Table("consultation_messages")]
    public class ConsultationMessage
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Column("session_id")]
        public int SessionId { get; set; }

        [ForeignKey("SessionId")]
        public virtual ConsultationSession Session { get; set; } = null!;

        [Column("sender")]
        public string Sender { get; set; } = string.Empty;

        [Column("message")]
        public string Message { get; set; } = string.Empty;

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}