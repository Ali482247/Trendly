using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Trendly.Migrations
{
    public partial class AddInfluencerContracts : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "InfluencerContracts",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    AgencyId = table.Column<Guid>(type: "uuid", nullable: false),
                    InfluencerProfileId = table.Column<Guid>(type: "uuid", nullable: false),
                    Model = table.Column<string>(type: "text", nullable: false, defaultValue: "Percentage"),
                    CommissionRate = table.Column<decimal>(type: "decimal(10,4)", nullable: false, defaultValue: 20m),
                    MinimumRate = table.Column<decimal>(type: "decimal(18,2)", nullable: false, defaultValue: 0m),
                    PaymentTermDays = table.Column<int>(type: "integer", nullable: false, defaultValue: 14),
                    ContractTermMonths = table.Column<int>(type: "integer", nullable: false, defaultValue: 12),
                    Status = table.Column<string>(type: "text", nullable: false, defaultValue: "Active"),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InfluencerContracts", x => x.Id);
                    table.ForeignKey(
                        name: "FK_InfluencerContracts_Agencies_AgencyId",
                        column: x => x.AgencyId,
                        principalTable: "Agencies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_InfluencerContracts_InfluencerProfiles_InfluencerProfileId",
                        column: x => x.InfluencerProfileId,
                        principalTable: "InfluencerProfiles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ContractChangeRequests",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ContractId = table.Column<Guid>(type: "uuid", nullable: false),
                    RequestedByUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    NewModel = table.Column<string>(type: "text", nullable: false),
                    NewCommissionRate = table.Column<decimal>(type: "decimal(10,4)", nullable: false),
                    Comment = table.Column<string>(type: "text", nullable: true),
                    Status = table.Column<string>(type: "text", nullable: false, defaultValue: "Pending"),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    RespondedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    RespondedByName = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ContractChangeRequests", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ContractChangeRequests_InfluencerContracts_ContractId",
                        column: x => x.ContractId,
                        principalTable: "InfluencerContracts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ContractChangeRequests_Users_RequestedByUserId",
                        column: x => x.RequestedByUserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_InfluencerContracts_AgencyId_InfluencerProfileId",
                table: "InfluencerContracts",
                columns: new[] { "AgencyId", "InfluencerProfileId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ContractChangeRequests_ContractId",
                table: "ContractChangeRequests",
                column: "ContractId");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "ContractChangeRequests");
            migrationBuilder.DropTable(name: "InfluencerContracts");
        }
    }
}
