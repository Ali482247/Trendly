using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Trendly.Migrations
{
    public partial class AddAnalyticsTemplates : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AnalyticsTemplates",
                columns: table => new
                {
                    Id = table.Column<Guid>(nullable: false),
                    UserId = table.Column<Guid>(nullable: false),
                    CampaignId = table.Column<Guid>(nullable: true),
                    Name = table.Column<string>(maxLength: 200, nullable: false),
                    Period = table.Column<string>(maxLength: 80, nullable: false),
                    Metric = table.Column<string>(maxLength: 32, nullable: false),
                    ValueFormat = table.Column<string>(maxLength: 32, nullable: false),
                    Visualization = table.Column<string>(maxLength: 32, nullable: false),
                    Size = table.Column<string>(maxLength: 16, nullable: false),
                    CreatedAt = table.Column<DateTime>(nullable: false),
                    UpdatedAt = table.Column<DateTime>(nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AnalyticsTemplates", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AnalyticsTemplates_Campaigns_CampaignId",
                        column: x => x.CampaignId,
                        principalTable: "Campaigns",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_AnalyticsTemplates_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AnalyticsTemplates_CampaignId",
                table: "AnalyticsTemplates",
                column: "CampaignId");

            migrationBuilder.CreateIndex(
                name: "IX_AnalyticsTemplates_UserId_UpdatedAt",
                table: "AnalyticsTemplates",
                columns: new[] { "UserId", "UpdatedAt" });
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable("AnalyticsTemplates");
        }
    }
}
