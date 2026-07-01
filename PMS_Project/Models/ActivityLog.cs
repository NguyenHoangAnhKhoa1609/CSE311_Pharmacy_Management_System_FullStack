using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PMS_Project.Models
{
	[Table("activity_logs")]
	public class ActivityLog
	{
		[Key]
		[Column("log_id")]
		public int LogId { get; set; }

		[Column("admin_id")]
		public int? AdminId { get; set; }

		[Column("admin_name")]
		public string AdminName { get; set; } = "Hệ thống";

		[Column("action_type")]
		public string ActionType { get; set; } = "";

		[Column("description")]
		public string Description { get; set; } = "";

		[Column("ip_address")]
		public string IpAddress { get; set; } = "";

		[Column("created_date")]
		public DateTime CreatedDate { get; set; } = DateTime.Now;
	}
}