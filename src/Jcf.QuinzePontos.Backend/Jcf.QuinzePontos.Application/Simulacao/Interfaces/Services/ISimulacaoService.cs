using Jcf.QuinzePontos.Application.Simulacao.Models.DTOs;

namespace Jcf.QuinzePontos.Application.Simulacao.Interfaces.Services
{
    public interface ISimulacaoService
    {
        /// <summary>Executa e grava o backtest. Devolve null, sem gravar, se o período não tiver concursos.</summary>
        Task<BacktestRespostaDTO?> BacktestAsync(BacktestRequestDTO pedido, Guid usuarioId);
    }
}
