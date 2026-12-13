import { useState, type ReactNode } from 'react'
import { data, inteiro, moeda } from '../lib/formatos'
import type { Simulacao } from '../lib/simulacoes'
import { ConcursoModal } from './ConcursoModal'
import { Dezenas } from './Dezenas'

const POR_PAGINA = 50

const rotulo = 'text-xs font-medium uppercase tracking-wide text-ink-tertiary'
const botao =
  'rounded-md border border-hairline px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink focus-visible:border-selo focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40'

const COR_ACERTOS: Record<number, string> = {
  15: 'bg-acerto-15 text-white',
  14: 'bg-acerto-14 text-[#0B2915]',
  13: 'bg-acerto-13 text-[#3D2E00]',
  12: 'bg-acerto-12 text-[#1F1D1B]',
}

/** Destaca a faixa de acerto. A de 11, a mais comum, fica sem cor. */
function Destaque({ acertos, children }: { acertos: number; children: ReactNode }) {
  return (
    <span className={`inline-block min-w-8 rounded-md px-2 py-0.5 text-center font-medium ${COR_ACERTOS[acertos] ?? ''}`}>
      {children}
    </span>
  )
}

function Montante({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <div className="bg-surface p-4">
      <dt className={rotulo}>{nome}</dt>
      <dd className="tabular mt-1 font-mono text-lg">{children}</dd>
    </div>
  )
}

export function ResultadoBacktest({ simulacao }: { simulacao: Simulacao }) {
  const [pagina, setPagina] = useState(1)
  const [selecionado, setSelecionado] = useState<number | null>(null)
  const { resultado } = simulacao

  const saldo = resultado.valorRecebido - resultado.valorGasto
  const totalPaginas = Math.max(1, Math.ceil(resultado.premiados.length / POR_PAGINA))
  const visiveis = resultado.premiados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  return (
    <section aria-label="Resultado da simulação" className="space-y-5">
      <header className="space-y-3 border-t border-hairline pt-5">
        <h2 className="font-display text-lg font-semibold">Simulação nº {simulacao.simulacaoId}, salva</h2>
        <p className="text-sm text-ink-secondary">
          {inteiro.format(resultado.totalConcursos)} {resultado.totalConcursos === 1 ? 'concurso' : 'concursos'}, do{' '}
          {simulacao.concursoInicial} ({data.format(new Date(simulacao.dataInicial))}) ao {simulacao.concursoFinal} (
          {data.format(new Date(simulacao.dataFinal))}).
        </p>
        <Dezenas numeros={simulacao.dezenas} />
      </header>

      <dl className="grid gap-px overflow-hidden rounded-lg border border-hairline bg-hairline sm:grid-cols-3">
        <Montante nome="Gasto">{moeda.format(resultado.valorGasto)}</Montante>
        <Montante nome="Recebido">{moeda.format(resultado.valorRecebido)}</Montante>
        <Montante nome="Saldo">
          <span className={saldo >= 0 ? 'text-success' : 'text-danger'}>{moeda.format(saldo)}</span>
        </Montante>
      </dl>

      {resultado.concursosSemPremioInformado > 0 && (
        <p className="rounded-md bg-brass-soft px-3 py-2.5 text-sm text-brass">
          Em {inteiro.format(resultado.concursosSemPremioInformado)}{' '}
          {resultado.concursosSemPremioInformado === 1 ? 'ocasião' : 'ocasiões'} a aposta acertou uma faixa que não teve
          ganhador na época. Como não há valor de prêmio registrado, ela não entrou no recebido.
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border border-hairline bg-surface">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-hairline text-xs uppercase tracking-wide text-ink-tertiary">
              <th className="px-4 py-3 font-medium">Faixa</th>
              <th className="px-4 py-3 text-right font-medium">Concursos</th>
              <th className="px-4 py-3 text-right font-medium">Prêmios (apostas de 15)</th>
            </tr>
          </thead>
          <tbody>
            {resultado.faixas.map((faixa) => (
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

      {resultado.premiados.length === 0 ? (
        <p className="text-sm text-ink-secondary">A aposta não teria sido premiada nesse período.</p>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className={rotulo}>Concursos premiados ({inteiro.format(resultado.premiados.length)})</h3>
            {totalPaginas > 1 && (
              <div className="flex items-center gap-2">
                <button type="button" className={botao} disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>
                  Anterior
                </button>
                <span className="tabular px-2 font-mono text-xs text-ink-tertiary">
                  {pagina} / {totalPaginas}
                </span>
                <button
                  type="button"
                  className={botao}
                  disabled={pagina >= totalPaginas}
                  onClick={() => setPagina(pagina + 1)}
                >
                  Próxima
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto rounded-lg border border-hairline bg-surface">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-hairline text-xs uppercase tracking-wide text-ink-tertiary">
                  <th className="px-4 py-3 font-medium">Concurso</th>
                  <th className="px-4 py-3 font-medium">Sorteio</th>
                  <th className="px-4 py-3 text-right font-medium">Acertos</th>
                  <th className="px-4 py-3 text-right font-medium">Recebido</th>
                </tr>
              </thead>
              <tbody>
                {visiveis.map((premiado) => (
                  <tr
                    key={premiado.numero}
                    onClick={() => setSelecionado(premiado.numero)}
                    className="cursor-pointer border-b border-hairline-subtle last:border-0 hover:bg-overlay"
                  >
                    <td className="tabular px-4 py-2 font-mono font-medium">
                      <button
                        type="button"
                        aria-label={`Ver detalhes do concurso ${premiado.numero}`}
                        className="underline decoration-hairline-strong underline-offset-4 hover:decoration-selo"
                      >
                        {premiado.numero}
                      </button>
                    </td>
                    <td className="tabular px-4 py-2 font-mono text-ink-secondary">
                      {data.format(new Date(premiado.data))}
                    </td>
                    <td className="tabular px-4 py-2 text-right font-mono">
                      <Destaque acertos={premiado.acertos}>{premiado.acertos}</Destaque>
                    </td>
                    <td className="tabular px-4 py-2 text-right font-mono">{moeda.format(premiado.valorRecebido)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selecionado !== null && (
        <ConcursoModal key={selecionado} numero={selecionado} onFechar={() => setSelecionado(null)} />
      )}
    </section>
  )
}
