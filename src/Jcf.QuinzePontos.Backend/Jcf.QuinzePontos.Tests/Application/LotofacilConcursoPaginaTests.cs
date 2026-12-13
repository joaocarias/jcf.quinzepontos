using Jcf.QuinzePontos.Application.LotofacilConcurso.Models.DTOs;
using Jcf.QuinzePontos.Domain.Entities;

namespace Jcf.QuinzePontos.Tests.Application
{
    public class LotofacilConcursoPaginaTests
    {
        [Fact]
        public void From_OrdenaDezenas_E_UsaRateioDaFaixaDe15Acertos()
        {
            var concurso = new LotofacilConcurso();
            concurso.SetRelations(
                new LotofacilDezenas(15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1),
                [new LotofacilRateio(2, "14 acertos", 300, 1500m), new LotofacilRateio(1, "15 acertos", 2, 900000m)],
                []);

            var resumo = LotofacilConcursoResumoDTO.From(concurso);

            Assert.Equal(Enumerable.Range(1, 15), resumo.Dezenas);
            Assert.Equal(2, resumo.Ganhadores15);
            Assert.Equal(900000m, resumo.Premio15);
        }

        [Fact]
        public void From_SemRelacoes_NaoInventaValores()
        {
            var resumo = LotofacilConcursoResumoDTO.From(new LotofacilConcurso());

            Assert.Empty(resumo.Dezenas);
            Assert.Null(resumo.Ganhadores15);
            Assert.Null(resumo.Premio15);
        }
    }
}
