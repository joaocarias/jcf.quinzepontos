using Jcf.QuinzePontos.Application.Simulacao.Models.DTOs;

namespace Jcf.QuinzePontos.Application.Simulacao.Interfaces.Services
{
    public interface ISimulacaoService
    {
        /// <summary>Executa e grava o backtest. Devolve null, sem gravar, se o período não tiver concursos.</summary>
        Task<BacktestRespostaDTO?> BacktestAsync(BacktestRequestDTO pedido, Guid usuarioId);

        /// <summary>O mesmo, para o Martingale. Recebe o mesmo pedido: aposta inicial e período.</summary>
        Task<MartingaleRespostaDTO?> MartingaleAsync(BacktestRequestDTO pedido, Guid usuarioId);

        /// <summary>Simulações salvas do usuário, da mais recente à mais antiga.</summary>
        Task<List<SimulacaoResumoDTO>> ListarAsync(Guid usuarioId);
    }
}
