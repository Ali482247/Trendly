using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Trendly.Migrations
{
    /// <inheritdoc />
    public partial class AddInfluencerFolders : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "InfluencerFolders",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    BrandProfileId = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    CreatedByUserId = table.Column<Guid>(type: "uuid", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InfluencerFolders", x => x.Id);
                    table.ForeignKey(
                        name: "FK_InfluencerFolders_BrandProfiles_BrandProfileId",
                        column: x => x.BrandProfileId,
                        principalTable: "BrandProfiles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "InfluencerFolderItems",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    FolderId = table.Column<Guid>(type: "uuid", nullable: false),
                    InfluencerProfileId = table.Column<Guid>(type: "uuid", nullable: false),
                    Note = table.Column<string>(type: "text", nullable: true),
                    AddedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InfluencerFolderItems", x => x.Id);
                    table.ForeignKey(
                        name: "FK_InfluencerFolderItems_InfluencerFolders_FolderId",
                        column: x => x.FolderId,
                        principalTable: "InfluencerFolders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_InfluencerFolderItems_InfluencerProfiles_InfluencerProfileId",
                        column: x => x.InfluencerProfileId,
                        principalTable: "InfluencerProfiles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_InfluencerFolders_BrandProfileId",
                table: "InfluencerFolders",
                column: "BrandProfileId");

            migrationBuilder.CreateIndex(
                name: "IX_InfluencerFolders_BrandProfileId_Name",
                table: "InfluencerFolders",
                columns: new[] { "BrandProfileId", "Name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_InfluencerFolderItems_FolderId_InfluencerProfileId",
                table: "InfluencerFolderItems",
                columns: new[] { "FolderId", "InfluencerProfileId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_InfluencerFolderItems_InfluencerProfileId",
                table: "InfluencerFolderItems",
                column: "InfluencerProfileId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "InfluencerFolderItems");
            migrationBuilder.DropTable(name: "InfluencerFolders");
        }
    }
}
