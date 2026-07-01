using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PMS_Project.Models
{
    [Table("categories")]
    public class Category
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Column("name")]
        public string Name { get; set; } = null!;

        [Column("slug")]
        public string Slug { get; set; } = null!;

        [Column("icon_name")]
        public string? IconName { get; set; }

        [Column("color_class")]
        public string? ColorClass { get; set; }
    }
}