using Jcf.QuinzePontos.Domain.Simulacao;

namespace Jcf.QuinzePontos.Domain.Entities
{
    /// <summary>
    /// Registro de um backtest feito por um usuário. Guarda o resultado como foi calculado,
    /// para que simulações possam ser comparadas depois.
    /// </summary>
    public class LotofacilSimulacao : EntityBase
    {
        public LotofacilSimulacao() { }

        public LotofacilSimulacao(
            Guid usuarioId,
            IEnumerable<int> dezenas,
            int concursoInicial,
            int concursoFinal,
            DateTime dataInicial,
            DateTime dataFinal,
            ResultadoBacktest resultado)
        {
            UsuarioId = usuarioId;
            Dezenas = [.. dezenas.Order()];
            ConcursoInicial = concursoInicial;
            ConcursoFinal = concursoFinal;
            DataInicial = dataInicial;
            DataFinal = dataFinal;
            TotalConcursos = resultado.TotalConcursos;
            ValorGasto = resultado.ValorGasto;
            ValorRecebido = resultado.ValorRecebido;
            ConcursosSemPremioInformado = resultado.ConcursosSemPremioInformado;

            var faixas = resultado.Faixas.ToDictionary(f => f.Acertos);
            (Concursos11, Cotas11) = (faixas[11].Concursos, faixas[11].Cotas);
            (Concursos12, Cotas12) = (faixas[12].Concursos, faixas[12].Cotas);
            (Concursos13, Cotas13) = (faixas[13].Concursos, faixas[13].Cotas);
            (Concursos14, Cotas14) = (faixas[14].Concursos, faixas[14].Cotas);
            (Concursos15, Cotas15) = (faixas[15].Concursos, faixas[15].Cotas);
        }

        public Guid UsuarioId { get; private set; }
        public int[] Dezenas { get; private set; } = [];

        // Intervalo efetivamente simulado, não o que foi pedido.
        public int ConcursoInicial { get; private set; }
        public int ConcursoFinal { get; private set; }
        public DateTime DataInicial { get; private set; }
        public DateTime DataFinal { get; private set; }
        public int TotalConcursos { get; private set; }

        public decimal ValorGasto { get; private set; }
        public decimal ValorRecebido { get; private set; }
        public int ConcursosSemPremioInformado { get; private set; }

        public int Concursos11 { get; private set; }
        public int Concursos12 { get; private set; }
        public int Concursos13 { get; private set; }
        public int Concursos14 { get; private set; }
        public int Concursos15 { get; private set; }

        public long Cotas11 { get; private set; }
        public long Cotas12 { get; private set; }
        public long Cotas13 { get; private set; }
        public long Cotas14 { get; private set; }
        public long Cotas15 { get; private set; }
    }
}
