using Jcf.QuinzePontos.Application.Simulacao.Interfaces.Services;
using Jcf.QuinzePontos.Application.Simulacao.Models.DTOs;
using Jcf.QuinzePontos.Domain.Entities;
using Jcf.QuinzePontos.Domain.Filters;
using Jcf.QuinzePontos.Domain.Interfaces.Repositories;
using Jcf.QuinzePontos.Domain.Simulacao;

namespace Jcf.QuinzePontos.Application.Simulacao.Services
{
    public class SimulacaoService : ISimulacaoService
    {
        private readonly ILotofacilConcursoRepository _concursos;
        private readonly ILotofacilSimulacaoRepository _simulacoes;

        public SimulacaoService(ILotofacilConcursoRepository concursos, ILotofacilSimulacaoRepository simulacoes)
        {
            _concursos = concursos;
            _simulacoes = simulacoes;
        }

        public async Task<BacktestRespostaDTO?> BacktestAsync(BacktestRequestDTO pedido, Guid usuarioId)
        {
            var sorteios = await GetSorteiosAsync(pedido);
            var resultado = Backtest.Executar(pedido.Dezenas!, sorteios);

            if (resultado.TotalConcursos == 0)
                return null;

            var periodo = ToPeriodo(sorteios);
            var simulacao = new LotofacilSimulacao(usuarioId, pedido.Dezenas!, periodo, resultado);
            await _simulacoes.CreateAsync(simulacao);

            return new BacktestRespostaDTO(
                simulacao.Id, simulacao.Dezenas, periodo.ConcursoInicial, periodo.ConcursoFinal,
                periodo.DataInicial, periodo.DataFinal, resultado);
        }

        public async Task<MartingaleRespostaDTO?> MartingaleAsync(BacktestRequestDTO pedido, Guid usuarioId)
        {
            var sorteios = await GetSorteiosAsync(pedido);
            var resultado = Martingale.Executar(pedido.Dezenas!, sorteios);

            if (resultado.TotalConcursos == 0)
                return null;

            var periodo = ToPeriodo(sorteios);
            var simulacao = new LotofacilSimulacao(usuarioId, pedido.Dezenas!, periodo, resultado);
            await _simulacoes.CreateAsync(simulacao);

            return new MartingaleRespostaDTO(
                simulacao.Id, simulacao.Dezenas, periodo.ConcursoInicial, periodo.ConcursoFinal,
                periodo.DataInicial, periodo.DataFinal, resultado);
        }

        public async Task<List<SimulacaoResumoDTO>> ListarAsync(Guid usuarioId)
        {
            var simulacoes = await _simulacoes.GetByUsuarioAsync(usuarioId);
            return [.. simulacoes.Select(ToResumo)];
        }

        private static SimulacaoResumoDTO ToResumo(LotofacilSimulacao s)
        {
            // No Backtest conta concursos premiados; no Martingale, ciclos encerrados.
            (int Acertos, int Vezes)[] faixas =
                [(15, s.Concursos15), (14, s.Concursos14), (13, s.Concursos13), (12, s.Concursos12), (11, s.Concursos11)];

            int? maiorFaixa = faixas.Where(f => f.Vezes > 0).Select(f => (int?)f.Acertos).FirstOrDefault();

            return new SimulacaoResumoDTO(
                s.Id, s.Tipo.ToString(), s.CreateAt, s.Dezenas, s.ConcursoInicial, s.ConcursoFinal, s.TotalConcursos,
                s.ValorGasto, s.ValorRecebido, faixas.Sum(f => f.Vezes), maiorFaixa, s.CiclosConcluidos, s.MaiorSequenciaPerdas, s.MaiorAposta);
        }

        private async Task<List<SorteioBacktest>> GetSorteiosAsync(BacktestRequestDTO pedido)
        {
            var datas = LotofacilConcursoFiltro.Criar(null, pedido.DataInicial, pedido.DataFinal);

            var concursos = await _concursos.GetIntervaloAsync(
                pedido.ConcursoInicial, pedido.ConcursoFinal, datas.DataInicial, datas.DataLimite);

            return [.. concursos.Where(c => c.Dezenas != null).Select(ToSorteio)];
        }

        private static PeriodoSimulado ToPeriodo(IReadOnlyCollection<SorteioBacktest> sorteios) => new(
            sorteios.Min(s => s.Numero), sorteios.Max(s => s.Numero),
            sorteios.Min(s => s.Data), sorteios.Max(s => s.Data));

        private static SorteioBacktest ToSorteio(Domain.Entities.LotofacilConcurso concurso)
        {
            var d = concurso.Dezenas!;
            int[] dezenas = [d.N1, d.N2, d.N3, d.N4, d.N5, d.N6, d.N7, d.N8, d.N9, d.N10, d.N11, d.N12, d.N13, d.N14, d.N15];

            // Na numeração da Caixa, a faixa 1 é a de 15 acertos e a faixa 5 a de 11.
            var premios = concurso.Rateios
                .Where(r => r.Faixa is >= 1 and <= 5)
                .GroupBy(r => 16 - r.Faixa!.Value)
                .ToDictionary(g => g.Key, g => g.First().ValorPremio ?? 0);

            return new SorteioBacktest(concurso.Numero, concurso.DataApuracao, dezenas, premios);
        }
    }
}
