using Jcf.QuinzePontos.Domain.Simulacao;

namespace Jcf.QuinzePontos.Application.Simulacao.Models.DTOs
{
    /// <summary>Período vazio significa todos os concursos; os critérios informados são combinados (E).</summary>
    public record BacktestRequestDTO(
        int[]? Dezenas,
        int? ConcursoInicial,
        int? ConcursoFinal,
        DateOnly? DataInicial,
        DateOnly? DataFinal);

    public record BacktestRespostaDTO(
        long SimulacaoId,
        IReadOnlyList<int> Dezenas,
        int ConcursoInicial,
        int ConcursoFinal,
        DateTime DataInicial,
        DateTime DataFinal,
        ResultadoBacktest Resultado);

    public record MartingaleRespostaDTO(
        long SimulacaoId,
        IReadOnlyList<int> Dezenas,
        int ConcursoInicial,
        int ConcursoFinal,
        DateTime DataInicial,
        DateTime DataFinal,
        ResultadoMartingale Resultado);
}
