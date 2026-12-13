namespace Jcf.QuinzePontos.Application.LotofacilConcurso.Models.DTOs
{
    public record LotofacilConcursoPaginaDTO(
        IReadOnlyList<LotofacilConcursoResumoDTO> Itens,
        int Pagina,
        int Tamanho,
        int Total);

    public record LotofacilConcursoResumoDTO(
        int Numero,
        DateTime DataApuracao,
        IReadOnlyList<int> Dezenas,
        IReadOnlyList<LotofacilFaixaDTO> Faixas)
    {
        public static LotofacilConcursoResumoDTO From(Domain.Entities.LotofacilConcurso concurso)
        {
            var d = concurso.Dezenas;
            int[] dezenas = d == null
                ? []
                : [d.N1, d.N2, d.N3, d.N4, d.N5, d.N6, d.N7, d.N8, d.N9, d.N10, d.N11, d.N12, d.N13, d.N14, d.N15];
            Array.Sort(dezenas);

            return new LotofacilConcursoResumoDTO(
                concurso.Numero,
                concurso.DataApuracao,
                dezenas,
                [.. concurso.Rateios
                    .OrderBy(r => r.Faixa)
                    .Select(r => new LotofacilFaixaDTO(
                        r.Faixa ?? 0, r.DescricaoFaixa ?? string.Empty, r.NumeroDeGanhadores ?? 0, r.ValorPremio ?? 0))]);
        }
    }
}
