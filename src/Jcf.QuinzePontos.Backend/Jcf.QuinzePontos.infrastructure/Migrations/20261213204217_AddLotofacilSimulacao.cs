using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Jcf.QuinzePontos.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddLotofacilSimulacao : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Simulacoes",
                schema: "loto_facil",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UsuarioId = table.Column<Guid>(type: "uuid", nullable: false),
                    Dezenas = table.Column<int[]>(type: "integer[]", nullable: false),
                    ConcursoInicial = table.Column<int>(type: "integer", nullable: false),
                    ConcursoFinal = table.Column<int>(type: "integer", nullable: false),
                    DataInicial = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DataFinal = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    TotalConcursos = table.Column<int>(type: "integer", nullable: false),
                    ValorGasto = table.Column<decimal>(type: "numeric", nullable: false),
                    ValorRecebido = table.Column<decimal>(type: "numeric", nullable: false),
                    ConcursosSemPremioInformado = table.Column<int>(type: "integer", nullable: false),
                    Concursos11 = table.Column<int>(type: "integer", nullable: false),
                    Concursos12 = table.Column<int>(type: "integer", nullable: false),
                    Concursos13 = table.Column<int>(type: "integer", nullable: false),
                    Concursos14 = table.Column<int>(type: "integer", nullable: false),
                    Concursos15 = table.Column<int>(type: "integer", nullable: false),
                    Cotas11 = table.Column<long>(type: "bigint", nullable: false),
                    Cotas12 = table.Column<long>(type: "bigint", nullable: false),
                    Cotas13 = table.Column<long>(type: "bigint", nullable: false),
                    Cotas14 = table.Column<long>(type: "bigint", nullable: false),
                    Cotas15 = table.Column<long>(type: "bigint", nullable: false),
                    Uid = table.Column<Guid>(type: "uuid", nullable: false),
                    IsActive = table.Column<bool>(type: "boolean", nullable: false),
                    CreateAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdateAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Simulacoes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Simulacoes_AspNetUsers_UsuarioId",
                        column: x => x.UsuarioId,
                        principalSchema: "loto_facil",
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Simulacoes_UsuarioId",
                schema: "loto_facil",
                table: "Simulacoes",
                column: "UsuarioId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Simulacoes",
                schema: "loto_facil");
        }
    }
}
