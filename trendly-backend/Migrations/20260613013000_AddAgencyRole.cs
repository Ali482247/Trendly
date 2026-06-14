using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Trendly.Migrations
{
    /// <inheritdoc />
    public partial class AddAgencyRole : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                INSERT INTO "Roles" ("Id", "Name")
                VALUES ('11111111-1111-1111-1111-000000000004', 'Agency')
                ON CONFLICT ("Id") DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DELETE FROM "Roles"
                WHERE "Id" = '11111111-1111-1111-1111-000000000004';
                """);
        }
    }
}
