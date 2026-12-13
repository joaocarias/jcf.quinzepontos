import { useState } from 'react'
import { FormSimulacao } from '../components/FormSimulacao'
import { ResultadoBacktest } from '../components/ResultadoBacktest'
import { simularBacktest, type Simulacao } from '../lib/simulacoes'

export default function BacktestPage() {
  const [simulacao, setSimulacao] = useState<Simulacao | null>(null)

  return (
    <div className="max-w-4xl space-y-6">
      <header>
        <h1 className="font-display text-xl font-semibold">Backtest de Apostas</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
          Descubra como uma aposta teria se saído nos concursos já sorteados. Marque as dezenas, escolha o período e veja
          quantas vezes ela faria de 11 a 15 acertos, quanto você teria gasto e quanto teria recebido. Cada simulação
          fica salva para comparação.
        </p>
        <p className="mt-2 max-w-2xl text-xs text-ink-tertiary">
          Considera o preço da aposta e os prêmios da época de cada concurso. Resultados passados não indicam os
          próximos sorteios.
        </p>
      </header>

      <FormSimulacao executar={simularBacktest} onResultado={setSimulacao} />

      {simulacao && <ResultadoBacktest key={simulacao.simulacaoId} simulacao={simulacao} />}
    </div>
  )
}
