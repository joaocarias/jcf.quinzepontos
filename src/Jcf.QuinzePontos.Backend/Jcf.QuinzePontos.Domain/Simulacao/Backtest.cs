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

    internal record Conferencia(decimal Custo, int Acertos, decimal Premio, int FaixasSemPremio, long[] Cotas)
    {
        public void SomarCotas(long[] totais)
        {
            for (var i = 0; i < totais.Length; i++)
                totais[i] += Cotas[i];
        }
    }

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

        internal const int Sorteadas = 15;
        internal const int MenorAcertoPremiado = 11;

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
            var concursosPorFaixa = new int[Sorteadas + 1];
            var cotasPorFaixa = new long[Sorteadas + 1];
            var premiados = new List<ConcursoPremiado>();
            var total = 0;
            var semPremio = 0;
            decimal gasto = 0, recebido = 0;

            foreach (var sorteio in sorteios)
            {
                if (Conferir(marcadas, sorteio) is not { } conferencia)
                    continue;

                total++;
                gasto += conferencia.Custo;

                if (conferencia.Acertos < MenorAcertoPremiado)
                    continue;

                concursosPorFaixa[conferencia.Acertos]++;
                conferencia.SomarCotas(cotasPorFaixa);
                semPremio += conferencia.FaixasSemPremio;
                recebido += conferencia.Premio;
                premiados.Add(new ConcursoPremiado(sorteio.Numero, sorteio.Data, conferencia.Acertos, conferencia.Premio));
            }

            return new ResultadoBacktest(
                total, gasto, recebido, semPremio, Faixas(concursosPorFaixa, cotasPorFaixa),
                [.. premiados.OrderByDescending(p => p.Numero)]);
        }

        /// <summary>Uma aposta (sem repetição) contra um concurso. Null quando o concurso fica de fora.</summary>
        internal static Conferencia? Conferir(HashSet<int> marcadas, SorteioBacktest sorteio)
        {
            if (!sorteio.Premios.TryGetValue(MenorAcertoPremiado, out var premioOnze) || premioOnze <= 0)
                return null;

            var custo = premioOnze / 2 * Combinacoes(marcadas.Count, Sorteadas);
            var acertos = sorteio.Dezenas.Count(marcadas.Contains);
            var cotas = new long[Sorteadas + 1];
            var semPremio = 0;
            decimal recebido = 0;

            for (var faixa = MenorAcertoPremiado; faixa <= acertos; faixa++)
            {
                // Escolhe `faixa` dezenas entre as acertadas e completa as 15 com dezenas erradas.
                cotas[faixa] = Combinacoes(acertos, faixa) * Combinacoes(marcadas.Count - acertos, Sorteadas - faixa);
                if (cotas[faixa] == 0)
                    continue;

                var premio = sorteio.Premios.GetValueOrDefault(faixa);
                // Faixa sem ganhador na época não tem valor de prêmio registrado.
                if (premio <= 0)
                    semPremio++;

                recebido += cotas[faixa] * premio;
            }

            return new Conferencia(custo, acertos, recebido, semPremio, cotas);
        }

        internal static List<FaixaBacktest> Faixas(int[] concursos, long[] cotas) =>
            [.. Enumerable.Range(MenorAcertoPremiado, Sorteadas - MenorAcertoPremiado + 1)
                .Reverse()
                .Select(f => new FaixaBacktest(f, concursos[f], cotas[f]))];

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
