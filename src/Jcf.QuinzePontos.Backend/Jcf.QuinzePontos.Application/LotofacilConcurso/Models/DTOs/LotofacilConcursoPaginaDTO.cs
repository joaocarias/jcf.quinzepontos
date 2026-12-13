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
        int? Ganhadores15,
        decimal? Premio15,
        decimal? ValorArrecadado)
    {
        private const int Faixa15Acertos = 1;

        public static LotofacilConcursoResumoDTO From(Domain.Entities.LotofacilConcurso concurso)
        {
            var d = concurso.Dezenas;
            int[] dezenas = d == null
                ? []
                : [d.N1, d.N2, d.N3, d.N4, d.N5, d.N6, d.N7, d.N8, d.N9, d.N10, d.N11, d.N12, d.N13, d.N14, d.N15];
            Array.Sort(dezenas);

            var faixa15 = concurso.Rateios.FirstOrDefault(r => r.Faixa == Faixa15Acertos);

            return new LotofacilConcursoResumoDTO(
                concurso.Numero,
                concurso.DataApuracao,
                dezenas,
                faixa15?.NumeroDeGanhadores,
                faixa15?.ValorPremio,
                concurso.ValorArrecadado);
        }
    }
}
