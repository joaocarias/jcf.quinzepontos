using Jcf.QuinzePontos.Domain.Simulacao;

namespace Jcf.QuinzePontos.Tests.Domain
{
    public class MartingaleTests
    {
        private static readonly Dictionary<int, decimal> Premios = new()
        {
            [11] = 2m, [12] = 4m, [13] = 10m, [14] = 1000m, [15] = 100000m
        };

        // A aposta é 1..15: o sorteio acerta tantas dezenas quantas tiver nesse intervalo.
        private static readonly int[] Aposta = [.. Enumerable.Range(1, 15)];

        private static SorteioBacktest Sorteio(int numero, int acertos) => new(
            numero, new DateTime(2020, 1, 1).AddDays(numero),
            [.. Enumerable.Range(1, acertos), .. Enumerable.Range(16, 15 - acertos)], Premios);

        private static SorteioBacktest Perda(int numero) => Sorteio(numero, 10);

        [Fact]
        public void DobraACadaPerda_E_OOnzeLucraAApostaInicial()
        {
            var r = Martingale.Executar(Aposta, [Perda(1), Perda(2), Perda(3), Sorteio(4, 11)]);

            Assert.Equal(1m + 2 + 4 + 8, r.ValorGasto);
            Assert.Equal(16m, r.ValorRecebido);
            Assert.Equal(1m, r.ValorRecebido - r.ValorGasto);
            Assert.Equal(8m, r.MaiorAposta);
            Assert.Equal(3, r.MaiorSequenciaPerdas);

            var ciclo = Assert.Single(r.Ciclos);
            Assert.Equal((1, 4, 4, 11), (ciclo.ConcursoInicial, ciclo.ConcursoFinal, ciclo.Apostas, ciclo.Acertos));
        }

        [Fact]
        public void DepoisDoPremio_VoltaAApostaInicial()
        {
            var r = Martingale.Executar(Aposta, [Perda(1), Sorteio(2, 11), Sorteio(3, 12)]);

            Assert.Equal(2, r.CiclosConcluidos);
            Assert.Equal(1m + 2 + 1, r.ValorGasto);
            Assert.Equal(1m, r.Ciclos[1].UltimaAposta);
            Assert.Equal(4m, r.Ciclos[1].ValorRecebido);
        }

        [Fact]
        public void CicloSemPremioNoFimDoPeriodo_FicaEmAberto()
        {
            var r = Martingale.Executar(Aposta, [Sorteio(1, 11), Perda(2), Perda(3)]);

            Assert.Equal(1, r.CiclosConcluidos);
            Assert.Equal(3m, r.ValorEmAberto);
            Assert.Null(r.Ciclos[^1].Acertos);
            Assert.Equal(0m, r.Ciclos[^1].ValorRecebido);
        }

        [Fact]
        public void OsCiclosSeguemAOrdemDosConcursos()
        {
            var r = Martingale.Executar(Aposta, [Sorteio(3, 11), Perda(1), Perda(2)]);

            Assert.Equal(1, r.CiclosConcluidos);
            Assert.Equal(7m, r.ValorGasto);
        }

        [Fact]
        public void PerdasDemais_InterrompemEmVezDeEstourar()
        {
            var perdas = Enumerable.Range(1, Martingale.LimiteDePerdas + 2).Select(Perda);

            Assert.Throws<LimiteDePerdasException>(() => Martingale.Executar(Aposta, perdas));
        }
    }
}
