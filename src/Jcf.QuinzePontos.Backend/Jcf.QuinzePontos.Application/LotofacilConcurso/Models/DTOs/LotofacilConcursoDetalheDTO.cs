namespace Jcf.QuinzePontos.Application.LotofacilConcurso.Models.DTOs
{
    public record LotofacilFaixaDTO(string Descricao, int Ganhadores, decimal ValorPremio);

    public record LotofacilLocalGanhadorDTO(string Uf, string Municipio, int Ganhadores);

    public record LotofacilConcursoDetalheDTO(
        int Numero,
        DateTime DataApuracao,
        IReadOnlyList<int> Dezenas,
        bool Acumulado,
        string? LocalSorteio,
        string? MunicipioUFSorteio,
        string? Observacao,
        decimal? ValorArrecadado,
        DateTime? DataProximoConcurso,
        decimal? ValorEstimadoProximoConcurso,
        decimal? ValorAcumuladoProximoConcurso,
        decimal? ValorAcumuladoConcursoEspecial,
        IReadOnlyList<LotofacilFaixaDTO> Faixas,
        IReadOnlyList<LotofacilLocalGanhadorDTO> LocaisGanhadores)
    {
        public static LotofacilConcursoDetalheDTO From(Domain.Entities.LotofacilConcurso concurso)
        {
            var resumo = LotofacilConcursoResumoDTO.From(concurso);

            return new LotofacilConcursoDetalheDTO(
                concurso.Numero,
                concurso.DataApuracao,
                resumo.Dezenas,
                concurso.Acumulado ?? false,
                concurso.LocalSorteio,
                concurso.NomeMunicipioUFSorteio,
                concurso.Observacao,
                concurso.ValorArrecadado,
                // Sem data informada pela Caixa, a coleta grava DateTime.MinValue.
                concurso.DataProximoConcurso is { Year: > 1 } proximo ? proximo : null,
                concurso.ValorEstimadoProximoConcurso,
                concurso.ValorAcumuladoProximoConcurso,
                concurso.ValorAcumuladoConcursoEspecial,
                [.. concurso.Rateios
                    .OrderBy(r => r.Faixa)
                    .Select(r => new LotofacilFaixaDTO(
                        r.DescricaoFaixa ?? string.Empty, r.NumeroDeGanhadores ?? 0, r.ValorPremio ?? 0))],
                [.. concurso.GanhadoresUF
                    .OrderByDescending(g => g.Ganhadores)
                    .ThenBy(g => g.UF)
                    .ThenBy(g => g.Municipio)
                    .Select(g => new LotofacilLocalGanhadorDTO(
                        g.UF ?? string.Empty, g.Municipio ?? string.Empty, g.Ganhadores ?? 0))]);
        }
    }
}
