namespace Jcf.QuinzePontos.infrastructure.Data.Queries.LotofacilConcurso
{
    public static class SqlGet
    {
        public const string _LAST_ = @"
                                SELECT * FROM loto_facil.""Concursos""
                                ORDER BY ""Numero"" DESC
                                LIMIT 1;

                                SELECT * FROM loto_facil.""Dezenas""
                                WHERE ""LotofacilConcursoId"" = (
                                    SELECT ""Id"" FROM loto_facil.""Concursos""
                                    ORDER BY ""Numero"" DESC
                                    LIMIT 1
                                );

                                SELECT * FROM loto_facil.""Rateios""
                                WHERE ""LotofacilConcursoId"" = (
                                    SELECT ""Id"" FROM loto_facil.""Concursos""
                                    ORDER BY ""Numero"" DESC
                                    LIMIT 1
                                );

                                SELECT * FROM loto_facil.""GanhadoresUF""
                                WHERE ""LotofacilConcursoId"" = (
                                    SELECT ""Id"" FROM loto_facil.""Concursos""
                                    ORDER BY ""Numero"" DESC
                                    LIMIT 1
                                );
                            ";

        public const string _BY_NUMERO_ = @"
                                SELECT * FROM loto_facil.""Concursos""
                                WHERE ""Numero"" = @Numero;

                                SELECT d.* FROM loto_facil.""Dezenas"" d
                                JOIN loto_facil.""Concursos"" c ON c.""Id"" = d.""LotofacilConcursoId""
                                WHERE c.""Numero"" = @Numero;

                                SELECT r.* FROM loto_facil.""Rateios"" r
                                JOIN loto_facil.""Concursos"" c ON c.""Id"" = r.""LotofacilConcursoId""
                                WHERE c.""Numero"" = @Numero;

                                SELECT g.* FROM loto_facil.""GanhadoresUF"" g
                                JOIN loto_facil.""Concursos"" c ON c.""Id"" = g.""LotofacilConcursoId""
                                WHERE c.""Numero"" = @Numero;
                            ";

        private const string _NO_INTERVALO_ = @"
                                WHERE (@NumeroInicial::int IS NULL OR c.""Numero"" >= @NumeroInicial::int)
                                  AND (@NumeroFinal::int IS NULL OR c.""Numero"" <= @NumeroFinal::int)
                                  AND (@DataInicial::timestamptz IS NULL OR c.""DataApuracao"" >= @DataInicial::timestamptz)
                                  AND (@DataLimite::timestamptz IS NULL OR c.""DataApuracao"" < @DataLimite::timestamptz)
                            ";

        public const string _INTERVALO_ = @"
                                SELECT c.* FROM loto_facil.""Concursos"" c" + _NO_INTERVALO_ + @";

                                SELECT d.* FROM loto_facil.""Dezenas"" d
                                JOIN loto_facil.""Concursos"" c ON c.""Id"" = d.""LotofacilConcursoId""" + _NO_INTERVALO_ + @";

                                SELECT r.* FROM loto_facil.""Rateios"" r
                                JOIN loto_facil.""Concursos"" c ON c.""Id"" = r.""LotofacilConcursoId""" + _NO_INTERVALO_ + @";
                            ";

        // Os casts são necessários: o PostgreSQL não infere o tipo de um parâmetro nulo.
        private const string _FILTRO_ = @"
                                WHERE (@Numero::int IS NULL OR ""Numero"" = @Numero::int)
                                  AND (@DataInicial::timestamptz IS NULL OR ""DataApuracao"" >= @DataInicial::timestamptz)
                                  AND (@DataLimite::timestamptz IS NULL OR ""DataApuracao"" < @DataLimite::timestamptz)
                            ";

        private const string _IDS_DA_PAGINA_ = @"
                                    SELECT ""Id"" FROM loto_facil.""Concursos""" + _FILTRO_ + @"
                                    ORDER BY ""Numero"" DESC
                                    LIMIT @Limit OFFSET @Start
                            ";

        public const string _LIST_ = @"
                                SELECT COUNT(*) FROM loto_facil.""Concursos""" + _FILTRO_ + @";

                                SELECT * FROM loto_facil.""Concursos""" + _FILTRO_ + @"
                                ORDER BY ""Numero"" DESC
                                LIMIT @Limit OFFSET @Start;

                                SELECT * FROM loto_facil.""Dezenas""
                                WHERE ""LotofacilConcursoId"" IN (" + _IDS_DA_PAGINA_ + @");

                                SELECT * FROM loto_facil.""Rateios""
                                WHERE ""LotofacilConcursoId"" IN (" + _IDS_DA_PAGINA_ + @");
                            ";
    }
}
