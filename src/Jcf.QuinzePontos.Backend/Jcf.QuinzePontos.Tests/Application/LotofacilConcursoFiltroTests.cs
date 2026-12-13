using Jcf.QuinzePontos.Domain.Filters;

namespace Jcf.QuinzePontos.Tests.Application
{
    public class LotofacilConcursoFiltroTests
    {
        [Fact]
        public void Criar_IncluiODiaFinalInteiro()
        {
            var filtro = LotofacilConcursoFiltro.Criar(null, new DateOnly(2010, 5, 3), new DateOnly(2010, 5, 31));

            Assert.Equal(new DateTime(2010, 5, 3, 0, 0, 0, DateTimeKind.Utc), filtro.DataInicial);
            Assert.Equal(new DateTime(2010, 6, 1, 0, 0, 0, DateTimeKind.Utc), filtro.DataLimite);
            Assert.Equal(DateTimeKind.Utc, filtro.DataLimite!.Value.Kind);
        }

        [Fact]
        public void Criar_SemCriterios_NaoRestringe()
        {
            Assert.Equal(new LotofacilConcursoFiltro(), LotofacilConcursoFiltro.Criar(null, null, null));
        }

        [Fact]
        public void Criar_ComDataFinalMaxima_NaoEstoura()
        {
            Assert.Null(LotofacilConcursoFiltro.Criar(null, null, DateOnly.MaxValue).DataLimite);
        }
    }
}
