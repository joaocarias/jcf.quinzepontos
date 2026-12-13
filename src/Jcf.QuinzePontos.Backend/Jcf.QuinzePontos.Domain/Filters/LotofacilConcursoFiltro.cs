namespace Jcf.QuinzePontos.Domain.Filters
{
    /// <summary>
    /// Critérios de busca de concursos. Os critérios informados são combinados (E).
    /// O período é fechado no início e aberto no fim: DataInicial &lt;= sorteio &lt; DataLimite.
    /// </summary>
    public record LotofacilConcursoFiltro(int? Numero = null, DateTime? DataInicial = null, DateTime? DataLimite = null)
    {
        public static LotofacilConcursoFiltro Criar(int? numero, DateOnly? de, DateOnly? ate)
        {
            // As datas de sorteio são gravadas como meia-noite UTC.
            static DateTime MeiaNoiteUtc(DateOnly data) => data.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);

            return new LotofacilConcursoFiltro(
                numero,
                de is { } inicio ? MeiaNoiteUtc(inicio) : null,
                ate is { } fim && fim < DateOnly.MaxValue ? MeiaNoiteUtc(fim.AddDays(1)) : null);
        }
    }
}
