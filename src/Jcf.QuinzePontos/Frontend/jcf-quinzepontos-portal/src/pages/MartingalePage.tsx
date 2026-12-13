import { useState } from 'react'
import { FormSimulacao } from '../components/FormSimulacao'
import { ResultadoMartingale } from '../components/ResultadoMartingale'
import { simularMartingale, type SimulacaoMartingale } from '../lib/simulacoes'

export default function MartingalePage() {
  const [simulacao, setSimulacao] = useState<SimulacaoMartingale | null>(null)

  return (
    <div className="max-w-4xl space-y-6">
      <header>
        <h1 className="font-display text-xl font-semibold">Martingale</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
          Simule a estratégia de dobrar a aposta a cada concurso sem prêmio, para recuperar o prejuízo acumulado. Quando
          a aposta faz 11 acertos ou mais, o ciclo termina e recomeça pelo valor inicial. Numa aposta de 15 dezenas, um
          ciclo que fecha com 11 acertos lucra o valor da aposta inicial.
        </p>
        <p className="mt-2 max-w-2xl text-xs text-ink-tertiary">
          O valor dobra sem limite: poucas dezenas de concursos sem prêmio já levam a apostas impossíveis de fazer na
          prática. Resultados passados não indicam os próximos sorteios.
        </p>
      </header>

      <FormSimulacao executar={simularMartingale} onResultado={setSimulacao} />

      {simulacao && <ResultadoMartingale key={simulacao.simulacaoId} simulacao={simulacao} />}
    </div>
  )
}
