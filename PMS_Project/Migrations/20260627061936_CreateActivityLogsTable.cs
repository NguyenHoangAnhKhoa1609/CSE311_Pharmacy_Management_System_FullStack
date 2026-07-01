using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PMS_Project.Migrations
{
    /// <inheritdoc />
    public partial class CreateActivityLogsTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Bảng activity_logs đã được tạo ở migration SyncActivityLogModel — không cần làm gì thêm
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Để trống
        }
    }
}