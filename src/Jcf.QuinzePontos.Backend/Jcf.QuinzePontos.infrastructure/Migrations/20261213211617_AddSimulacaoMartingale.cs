using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Jcf.QuinzePontos.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddSimulacaoMartingale : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CiclosConcluidos",
                schema: "loto_facil",
                table: "Simulacoes",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "MaiorAposta",
                schema: "loto_facil",
                table: "Simulacoes",
                type: "numeric",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "MaiorSequenciaPerdas",
                schema: "loto_facil",
                table: "Simulacoes",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Tipo",
                schema: "loto_facil",
                table: "Simulacoes",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "ValorEmAberto",
                schema: "loto_facil",
                table: "Simulacoes",
                type: "numeric",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CiclosConcluidos",
                schema: "loto_facil",
                table: "Simulacoes");

            migrationBuilder.DropColumn(
                name: "MaiorAposta",
                schema: "loto_facil",
                table: "Simulacoes");

            migrationBuilder.DropColumn(
                name: "MaiorSequenciaPerdas",
                schema: "loto_facil",
                table: "Simulacoes");

            migrationBuilder.DropColumn(
                name: "Tipo",
                schema: "loto_facil",
                table: "Simulacoes");

            migrationBuilder.DropColumn(
                name: "ValorEmAberto",
                schema: "loto_facil",
                table: "Simulacoes");
        }
    }
}
