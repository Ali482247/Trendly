using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Trendly.Migrations
{
    public partial class AddAgencyMemberPermissions : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "InvitedByUserId",
                table: "AgencyMembers",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "CanManageFinances",
                table: "AgencyMembers",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "CanManageInfluencers",
                table: "AgencyMembers",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "CanManageCampaigns",
                table: "AgencyMembers",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "CanViewAnalytics",
                table: "AgencyMembers",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddForeignKey(
                name: "FK_AgencyMembers_Users_InvitedByUserId",
                table: "AgencyMembers",
                column: "InvitedByUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey("FK_AgencyMembers_Users_InvitedByUserId", "AgencyMembers");
            migrationBuilder.DropColumn("InvitedByUserId", "AgencyMembers");
            migrationBuilder.DropColumn("CanManageFinances", "AgencyMembers");
            migrationBuilder.DropColumn("CanManageInfluencers", "AgencyMembers");
            migrationBuilder.DropColumn("CanManageCampaigns", "AgencyMembers");
            migrationBuilder.DropColumn("CanViewAnalytics", "AgencyMembers");
        }
    }
}
