namespace Jcf.QuinzePontos.Domain.Simulacao
{
    /// <summary>Dados de um concurso sorteado que o backtest precisa. Premios é indexado pelos acertos (11 a 15).</summary>
    public record SorteioBacktest(int Numero, DateTime Data, IReadOnlyCollection<int> Dezenas, IReadOnlyDictionary<int, decimal> Premios);

    public record ConcursoPremiado(int Numero, DateTime Data, int Acertos, decimal ValorRecebido);

    /// <summary>
    /// Concursos: em quantos sorteios esse foi o maior acerto da aposta.
    /// Cotas: quantas combinações de 15 dezenas fizeram exatamente esse acerto.
    /// </summary>
    public record FaixaBacktest(int Acertos, int Concursos, long Cotas);

    public record ResultadoBacktest(
        int TotalConcursos,
        decimal ValorGasto,
        decimal ValorRecebido,
        int ConcursosSemPremioInformado,
        IReadOnlyList<FaixaBacktest> Faixas,
        IReadOnlyList<ConcursoPremiado> Premiados);

    /// <summary>
    /// Confere uma aposta contra concursos já sorteados. Uma aposta com mais de 15 dezenas equivale a
    /// todas as combinações de 15 que ela cobre, tanto no custo quanto nos prêmios.
    /// Os prêmios são os pagos na época: o rateio não é recalculado por causa da aposta simulada.
    /// </summary>
    public static class Backtest
    {
        public const int MinimoDezenas = 15;
        public const int MaximoDezenas = 20;
        public const int MaiorDezena = 25;

        private const int Sorteadas = 15;
        private const int MenorAcertoPremiado = 11;

        public static bool ApostaValida(IReadOnlyCollection<int> dezenas) =>
            dezenas.Count is >= MinimoDezenas and <= MaximoDezenas
            && dezenas.Distinct().Count() == dezenas.Count
            && dezenas.All(d => d is >= 1 and <= MaiorDezena);

        /// <summary>
        /// Concursos sem o prêmio de 11 acertos ficam de fora, porque dele sai o preço da aposta
        /// (o prêmio de 11 paga o dobro do bilhete).
        /// </summary>
        public static ResultadoBacktest Executar(IReadOnlyCollection<int> aposta, IEnumerable<SorteioBacktest> sorteios)
        {
            if (!ApostaValida(aposta))
                throw new ArgumentException("Aposta inválida.", nameof(aposta));

            var marcadas = aposta.ToHashSet();
            var combinacoes = Combinacoes(marcadas.Count, Sorteadas);
            var concursosPorFaixa = new int[Sorteadas + 1];
            var cotasPorFaixa = new long[Sorteadas + 1];
            var premiados = new List<ConcursoPremiado>();
            var total = 0;
            var semPremio = 0;
            decimal gasto = 0, recebido = 0;

            foreach (var sorteio in sorteios)
            {
                if (!sorteio.Premios.TryGetValue(MenorAcertoPremiado, out var premioOnze) || premioOnze <= 0)
                    continue;

                total++;
                gasto += premioOnze / 2 * combinacoes;

                var acertos = sorteio.Dezenas.Count(marcadas.Contains);
                if (acertos < MenorAcertoPremiado)
                    continue;

                concursosPorFaixa[acertos]++;
                decimal doConcurso = 0;

                for (var faixa = MenorAcertoPremiado; faixa <= acertos; faixa++)
                {
                    // Escolhe `faixa` dezenas entre as acertadas e completa as 15 com dezenas erradas.
                    var cotas = Combinacoes(acertos, faixa) * Combinacoes(marcadas.Count - acertos, Sorteadas - faixa);
                    if (cotas == 0)
                        continue;

                    cotasPorFaixa[faixa] += cotas;

                    var premio = sorteio.Premios.GetValueOrDefault(faixa);
                    // Faixa sem ganhador na época não tem valor de prêmio registrado.
                    if (premio <= 0)
                        semPremio++;

                    doConcurso += cotas * premio;
                }

                recebido += doConcurso;
                premiados.Add(new ConcursoPremiado(sorteio.Numero, sorteio.Data, acertos, doConcurso));
            }

            var faixas = Enumerable.Range(MenorAcertoPremiado, Sorteadas - MenorAcertoPremiado + 1)
                .Reverse()
                .Select(f => new FaixaBacktest(f, concursosPorFaixa[f], cotasPorFaixa[f]))
                .ToList();

            return new ResultadoBacktest(
                total, gasto, recebido, semPremio, faixas,
                [.. premiados.OrderByDescending(p => p.Numero)]);
        }

        public static long Combinacoes(int n, int k)
        {
            if (k < 0 || k > n)
                return 0;

            long resultado = 1;
            for (var i = 1; i <= k; i++)
                resultado = resultado * (n - k + i) / i;

            return resultado;
        }
    }
}
