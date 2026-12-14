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

    /// <summary>Uma simulação salva, sem o detalhe por concurso ou ciclo. Os campos do Martingale vêm nulos no Backtest.</summary>
    public record SimulacaoResumoDTO(
        long Id,
        string Tipo,
        DateTime CriadaEm,
        IReadOnlyList<int> Dezenas,
        int ConcursoInicial,
        int ConcursoFinal,
        int TotalConcursos,
        decimal ValorGasto,
        decimal ValorRecebido,
        int Premiados,
        int? MaiorFaixa,
        int? CiclosConcluidos,
        int? MaiorSequenciaPerdas,
        decimal? MaiorAposta);

    public record MartingaleRespostaDTO(
        long SimulacaoId,
        IReadOnlyList<int> Dezenas,
        int ConcursoInicial,
        int ConcursoFinal,
        DateTime DataInicial,
        DateTime DataFinal,
        ResultadoMartingale Resultado);
}
