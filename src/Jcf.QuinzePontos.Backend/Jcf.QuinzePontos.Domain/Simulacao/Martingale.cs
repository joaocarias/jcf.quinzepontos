namespace Jcf.QuinzePontos.Domain.Simulacao
{
    /// <summary>
    /// Um ciclo começa na aposta inicial e termina no primeiro concurso com 11 acertos ou mais.
    /// Acertos é null no ciclo que o período encerrou antes de haver prêmio.
    /// </summary>
    public record CicloMartingale(
        int Ciclo,
        int ConcursoInicial,
        int ConcursoFinal,
        DateTime DataFinal,
        int Apostas,
        decimal UltimaAposta,
        decimal ValorGasto,
        decimal ValorRecebido,
        int? Acertos);

    public record ResultadoMartingale(
        int TotalConcursos,
        decimal ValorGasto,
        decimal ValorRecebido,
        int ConcursosSemPremioInformado,
        int CiclosConcluidos,
        int MaiorSequenciaPerdas,
        decimal MaiorAposta,
        decimal ValorEmAberto,
        IReadOnlyList<FaixaBacktest> Faixas,
        IReadOnlyList<CicloMartingale> Ciclos);

    public class LimiteDePerdasException : Exception
    {
        public LimiteDePerdasException()
            : base($"A aposta passou de {Martingale.LimiteDePerdas} perdas seguidas; o valor a dobrar deixa de fazer sentido.") { }
    }

    /// <summary>
    /// A cada concurso sem prêmio a aposta seguinte dobra (o dobro de bilhetes iguais); com 11 acertos
    /// ou mais o ciclo termina e volta à aposta inicial. Como o prêmio de 11 é o dobro do bilhete, um
    /// ciclo de aposta simples que fecha em 11 acertos lucra o valor da aposta inicial.
    /// </summary>
    public static class Martingale
    {
        public const int LimiteDePerdas = 60;

        public static ResultadoMartingale Executar(IReadOnlyCollection<int> aposta, IEnumerable<SorteioBacktest> sorteios)
        {
            if (!Backtest.ApostaValida(aposta))
                throw new ArgumentException("Aposta inválida.", nameof(aposta));

            var marcadas = aposta.ToHashSet();
            var concursosPorFaixa = new int[Backtest.Sorteadas + 1];
            var cotasPorFaixa = new long[Backtest.Sorteadas + 1];
            var ciclos = new List<CicloMartingale>();
            var total = 0;
            var semPremio = 0;
            var maiorSequencia = 0;
            decimal gasto = 0, recebido = 0, maiorAposta = 0;

            var perdas = 0;
            var inicio = 0;
            decimal gastoNoCiclo = 0;
            CicloMartingale? aberto = null;

            // A ordem dos concursos é o que forma os ciclos.
            foreach (var sorteio in sorteios.OrderBy(s => s.Numero))
            {
                if (Backtest.Conferir(marcadas, sorteio) is not { } conferencia)
                    continue;

                if (perdas > LimiteDePerdas)
                    throw new LimiteDePerdasException();

                if (perdas == 0)
                    inicio = sorteio.Numero;

                var multiplicador = (decimal)(1L << perdas);
                var valorAposta = conferencia.Custo * multiplicador;

                total++;
                gasto += valorAposta;
                gastoNoCiclo += valorAposta;
                maiorAposta = Math.Max(maiorAposta, valorAposta);

                var premiado = conferencia.Acertos >= Backtest.MenorAcertoPremiado;
                var premio = conferencia.Premio * multiplicador;
                var ciclo = new CicloMartingale(
                    ciclos.Count + 1, inicio, sorteio.Numero, sorteio.Data, perdas + 1, valorAposta,
                    gastoNoCiclo, premiado ? premio : 0, premiado ? conferencia.Acertos : null);

                if (!premiado)
                {
                    perdas++;
                    maiorSequencia = Math.Max(maiorSequencia, perdas);
                    aberto = ciclo;
                    continue;
                }

                concursosPorFaixa[conferencia.Acertos]++;
                conferencia.SomarCotas(cotasPorFaixa);
                semPremio += conferencia.FaixasSemPremio;
                recebido += premio;
                ciclos.Add(ciclo);
                (perdas, gastoNoCiclo, aberto) = (0, 0, null);
            }

            var concluidos = ciclos.Count;
            if (aberto != null)
                ciclos.Add(aberto);

            return new ResultadoMartingale(
                total, gasto, recebido, semPremio, concluidos, maiorSequencia, maiorAposta,
                aberto?.ValorGasto ?? 0, Backtest.Faixas(concursosPorFaixa, cotasPorFaixa), ciclos);
        }
    }
}
