import type { ReactNode } from 'react'
import { data, inteiro } from '../lib/formatos'
import type { FaixaBacktest, SimulacaoBase } from '../lib/simulacoes'
import { Dezenas } from './Dezenas'

export const rotulo = 'text-xs font-medium uppercase tracking-wide text-ink-tertiary'
export const caixaTabela = 'overflow-x-auto rounded-lg border border-hairline bg-surface'
export const linhaCabecalho = 'border-b border-hairline text-xs uppercase tracking-wide text-ink-tertiary'

const botao =
  'rounded-md border border-hairline px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink focus-visible:border-selo focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40'

const COR_ACERTOS: Record<number, string> = {
  15: 'bg-acerto-15 text-white',
  14: 'bg-acerto-14 text-[#0B2915]',
  13: 'bg-acerto-13 text-[#3D2E00]',
  12: 'bg-acerto-12 text-[#1F1D1B]',
}

/** Destaca a faixa de acerto. A de 11, a mais comum, fica sem cor. */
export function Destaque({ acertos, children }: { acertos: number; children: ReactNode }) {
  return (
    <span className={`inline-block min-w-8 rounded-md px-2 py-0.5 text-center font-medium ${COR_ACERTOS[acertos] ?? ''}`}>
      {children}
    </span>
  )
}

export function Montante({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <div className="bg-surface p-4">
      <dt className={rotulo}>{nome}</dt>
      <dd className="tabular mt-1 font-mono text-lg">{children}</dd>
    </div>
  )
}

export function CabecalhoSimulacao({ simulacao, totalConcursos }: { simulacao: SimulacaoBase; totalConcursos: number }) {
  return (
    <header className="space-y-3 border-t border-hairline pt-5">
      <h2 className="font-display text-lg font-semibold">Simulação nº {simulacao.simulacaoId}, salva</h2>
      <p className="text-sm text-ink-secondary">
        {inteiro.format(totalConcursos)} {totalConcursos === 1 ? 'concurso' : 'concursos'}, do{' '}
        {simulacao.concursoInicial} ({data.format(new Date(simulacao.dataInicial))}) ao {simulacao.concursoFinal} (
        {data.format(new Date(simulacao.dataFinal))}).
      </p>
      <Dezenas numeros={simulacao.dezenas} />
    </header>
  )
}

export function AvisoSemPremio({ ocasioes }: { ocasioes: number }) {
  if (ocasioes === 0) return null

  return (
    <p className="rounded-md bg-brass-soft px-3 py-2.5 text-sm text-brass">
      Em {inteiro.format(ocasioes)} {ocasioes === 1 ? 'ocasião' : 'ocasiões'} a aposta acertou uma faixa que não teve
      ganhador na época. Como não há valor de prêmio registrado, ela não entrou no recebido.
    </p>
  )
}

export function TabelaFaixas({ faixas, contagem }: { faixas: FaixaBacktest[]; contagem: string }) {
  return (
    <div className={caixaTabela}>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className={linhaCabecalho}>
            <th className="px-4 py-3 font-medium">Faixa</th>
            <th className="px-4 py-3 text-right font-medium">{contagem}</th>
            <th className="px-4 py-3 text-right font-medium">Prêmios (apostas de 15)</th>
          </tr>
        </thead>
        <tbody>
          {faixas.map((faixa) => (
            <tr key={faixa.acertos} className="border-b border-hairline-subtle last:border-0">
              <td className="px-4 py-2">
                {/* Só ganha cor a faixa que a aposta de fato atingiu. */}
                <Destaque acertos={faixa.cotas > 0 ? faixa.acertos : 0}>{faixa.acertos} acertos</Destaque>
              </td>
              <td className="tabular px-4 py-2 text-right font-mono">{inteiro.format(faixa.concursos)}</td>
              <td className="tabular px-4 py-2 text-right font-mono">{inteiro.format(faixa.cotas)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Paginador({ pagina, total, onChange }: { pagina: number; total: number; onChange: (pagina: number) => void }) {
  if (total <= 1) return null

  return (
    <div className="flex items-center gap-2">
      <button type="button" className={botao} disabled={pagina <= 1} onClick={() => onChange(pagina - 1)}>
        Anterior
      </button>
      <span className="tabular px-2 font-mono text-xs text-ink-tertiary">
        {pagina} / {total}
      </span>
      <button type="button" className={botao} disabled={pagina >= total} onClick={() => onChange(pagina + 1)}>
        Próxima
      </button>
    </div>
  )
}
