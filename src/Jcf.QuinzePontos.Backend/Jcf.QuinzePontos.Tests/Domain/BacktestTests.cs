using Jcf.QuinzePontos.Domain.Simulacao;

namespace Jcf.QuinzePontos.Tests.Domain
{
    public class BacktestTests
    {
        private static readonly Dictionary<int, decimal> Premios = new()
        {
            [11] = 2m, [12] = 4m, [13] = 10m, [14] = 1000m, [15] = 100000m
        };

        // Sorteia 1..15; uma aposta acerta tantas dezenas quantas tiver nesse intervalo.
        private static SorteioBacktest Sorteio(int numero = 1, Dictionary<int, decimal>? premios = null) =>
            new(numero, new DateTime(2020, 1, numero), [.. Enumerable.Range(1, 15)], premios ?? Premios);

        private static int[] Aposta(int certas, int erradas) =>
            [.. Enumerable.Range(1, certas), .. Enumerable.Range(16, erradas)];

        private static FaixaBacktest Faixa(ResultadoBacktest r, int acertos) => r.Faixas.Single(f => f.Acertos == acertos);

        [Fact]
        public void ApostaDe15_Com12Acertos_RecebeSoAFaixaDe12()
        {
            var r = Backtest.Executar(Aposta(12, 3), [Sorteio()]);

            Assert.Equal(1m, r.ValorGasto);
            Assert.Equal(4m, r.ValorRecebido);
            Assert.Equal(1, Faixa(r, 12).Concursos);
            Assert.Equal(1, Faixa(r, 12).Cotas);
            Assert.Equal(0, Faixa(r, 11).Cotas);
            Assert.Equal(12, Assert.Single(r.Premiados).Acertos);
        }

        [Fact]
        public void ApostaSemPremio_SoGasta()
        {
            var r = Backtest.Executar(Aposta(10, 5), [Sorteio()]);

            Assert.Equal(1, r.TotalConcursos);
            Assert.Equal(1m, r.ValorGasto);
            Assert.Equal(0m, r.ValorRecebido);
            Assert.Empty(r.Premiados);
        }

        [Fact]
        public void ApostaDe16_Com15Acertos_SomaTodasAsCombinacoes()
        {
            // Das 16 combinações de 15, uma tem os 15 acertos e quinze têm 14.
            var r = Backtest.Executar(Aposta(15, 1), [Sorteio()]);

            Assert.Equal(16m, r.ValorGasto);
            Assert.Equal(1, Faixa(r, 15).Cotas);
            Assert.Equal(15, Faixa(r, 14).Cotas);
            Assert.Equal(100000m + 15 * 1000m, r.ValorRecebido);
            Assert.Equal(1, Faixa(r, 15).Concursos);
            Assert.Equal(0, Faixa(r, 14).Concursos);
        }

        [Fact]
        public void ApostaDe20_CustaTodasAsCombinacoes()
        {
            var r = Backtest.Executar(Aposta(10, 10), [Sorteio()]);

            Assert.Equal(15504m, r.ValorGasto);
        }

        [Fact]
        public void FaixaSemGanhadorNaEpoca_EAvisadaENaoEntraNoRecebido()
        {
            var premios = new Dictionary<int, decimal>(Premios) { [15] = 0m };

            var r = Backtest.Executar(Aposta(15, 0), [Sorteio(premios: premios)]);

            Assert.Equal(1, Faixa(r, 15).Concursos);
            Assert.Equal(1, r.ConcursosSemPremioInformado);
            Assert.Equal(0m, r.ValorRecebido);
        }

        [Fact]
        public void ConcursoSemPremioDe11_FicaDeFora_E_PremiadosVemDoMaisRecente()
        {
            var semPreco = Sorteio(3, new Dictionary<int, decimal>());

            var r = Backtest.Executar(Aposta(11, 4), [Sorteio(1), semPreco, Sorteio(2)]);

            Assert.Equal(2, r.TotalConcursos);
            Assert.Equal([2, 1], r.Premiados.Select(p => p.Numero));
        }

        [Theory]
        [InlineData(14, 0)]
        [InlineData(15, 6)]
        public void ApostaForaDoTamanho_ERecusada(int certas, int erradas)
        {
            Assert.False(Backtest.ApostaValida(Aposta(certas, erradas)));
        }

        [Fact]
        public void ApostaComDezenaRepetidaOuForaDoVolante_ERecusada()
        {
            Assert.False(Backtest.ApostaValida([.. Aposta(14, 0), 14]));
            Assert.False(Backtest.ApostaValida([.. Aposta(14, 0), 26]));
        }
    }
}
