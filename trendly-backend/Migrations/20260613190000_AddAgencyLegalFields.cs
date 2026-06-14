using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Trendly.Migrations
{
    public partial class AddAgencyLegalFields : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>("LegalName", "Agencies", nullable: true);
            migrationBuilder.AddColumn<string>("Inn", "Agencies", nullable: true);
            migrationBuilder.AddColumn<string>("Kpp", "Agencies", nullable: true);
            migrationBuilder.AddColumn<string>("Ogrn", "Agencies", nullable: true);
            migrationBuilder.AddColumn<string>("LegalAddress", "Agencies", nullable: true);
            migrationBuilder.AddColumn<string>("DirectorName", "Agencies", nullable: true);
            migrationBuilder.AddColumn<string>("Phone", "Agencies", nullable: true);
            migrationBuilder.AddColumn<string>("BankAccount", "Agencies", nullable: true);
            migrationBuilder.AddColumn<string>("CorrespondentAccount", "Agencies", nullable: true);
            migrationBuilder.AddColumn<string>("BankName", "Agencies", nullable: true);
            migrationBuilder.AddColumn<string>("Bik", "Agencies", nullable: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn("LegalName", "Agencies");
            migrationBuilder.DropColumn("Inn", "Agencies");
            migrationBuilder.DropColumn("Kpp", "Agencies");
            migrationBuilder.DropColumn("Ogrn", "Agencies");
            migrationBuilder.DropColumn("LegalAddress", "Agencies");
            migrationBuilder.DropColumn("DirectorName", "Agencies");
            migrationBuilder.DropColumn("Phone", "Agencies");
            migrationBuilder.DropColumn("BankAccount", "Agencies");
            migrationBuilder.DropColumn("CorrespondentAccount", "Agencies");
            migrationBuilder.DropColumn("BankName", "Agencies");
            migrationBuilder.DropColumn("Bik", "Agencies");
        }
    }
}
