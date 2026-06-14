using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Trendly.Migrations
{
    public partial class AddAgencyTables : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Agencies",
                columns: table => new
                {
                    Id = table.Column<Guid>(nullable: false),
                    Name = table.Column<string>(nullable: false, defaultValue: ""),
                    Website = table.Column<string>(nullable: true),
                    Description = table.Column<string>(nullable: true),
                    LogoFileId = table.Column<Guid>(nullable: true),
                    Plan = table.Column<string>(nullable: false, defaultValue: "Free"),
                    CreatedAt = table.Column<DateTime>(nullable: false),
                    UpdatedAt = table.Column<DateTime>(nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Agencies", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Agencies_Files_LogoFileId",
                        column: x => x.LogoFileId,
                        principalTable: "Files",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "AgencyMembers",
                columns: table => new
                {
                    Id = table.Column<Guid>(nullable: false),
                    AgencyId = table.Column<Guid>(nullable: false),
                    UserId = table.Column<Guid>(nullable: false),
                    Role = table.Column<string>(nullable: false, defaultValue: "Member"),
                    JoinedAt = table.Column<DateTime>(nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AgencyMembers", x => x.Id);
                    table.ForeignKey("FK_AgencyMembers_Agencies_AgencyId", x => x.AgencyId, "Agencies", "Id", onDelete: ReferentialAction.Cascade);
                    table.ForeignKey("FK_AgencyMembers_Users_UserId", x => x.UserId, "Users", "Id", onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AgencyBrands",
                columns: table => new
                {
                    Id = table.Column<Guid>(nullable: false),
                    AgencyId = table.Column<Guid>(nullable: false),
                    BrandProfileId = table.Column<Guid>(nullable: false),
                    LinkedAt = table.Column<DateTime>(nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AgencyBrands", x => x.Id);
                    table.ForeignKey("FK_AgencyBrands_Agencies_AgencyId", x => x.AgencyId, "Agencies", "Id", onDelete: ReferentialAction.Cascade);
                    table.ForeignKey("FK_AgencyBrands_BrandProfiles_BrandProfileId", x => x.BrandProfileId, "BrandProfiles", "Id", onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AgencyInvitations",
                columns: table => new
                {
                    Id = table.Column<Guid>(nullable: false),
                    AgencyId = table.Column<Guid>(nullable: false),
                    Email = table.Column<string>(nullable: false, defaultValue: ""),
                    Role = table.Column<string>(nullable: false, defaultValue: "Viewer"),
                    Status = table.Column<string>(nullable: false, defaultValue: "Pending"),
                    InvitedByUserId = table.Column<Guid>(nullable: true),
                    ExpiresAt = table.Column<DateTime>(nullable: false),
                    CreatedAt = table.Column<DateTime>(nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AgencyInvitations", x => x.Id);
                    table.ForeignKey("FK_AgencyInvitations_Agencies_AgencyId", x => x.AgencyId, "Agencies", "Id", onDelete: ReferentialAction.Cascade);
                    table.ForeignKey("FK_AgencyInvitations_Users_InvitedByUserId", x => x.InvitedByUserId, "Users", "Id", onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateIndex("IX_AgencyMembers_AgencyId", "AgencyMembers", "AgencyId");
            migrationBuilder.CreateIndex("IX_AgencyMembers_UserId", "AgencyMembers", "UserId");
            migrationBuilder.CreateIndex("IX_AgencyBrands_AgencyId", "AgencyBrands", "AgencyId");
            migrationBuilder.CreateIndex("IX_AgencyInvitations_AgencyId", "AgencyInvitations", "AgencyId");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable("AgencyInvitations");
            migrationBuilder.DropTable("AgencyBrands");
            migrationBuilder.DropTable("AgencyMembers");
            migrationBuilder.DropTable("Agencies");
        }
    }
}
