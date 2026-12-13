import { useState } from 'react'
import { data, inteiro, moeda } from '../lib/formatos'
import type { Simulacao } from '../lib/simulacoes'
import { ConcursoModal } from './ConcursoModal'
import {
  AvisoSemPremio,
  CabecalhoSimulacao,
  caixaTabela,
  Destaque,
  linhaCabecalho,
  Montante,
  Paginador,
  rotulo,
  TabelaFaixas,
} from './PartesSimulacao'

const POR_PAGINA = 50

export function ResultadoBacktest({ simulacao }: { simulacao: Simulacao }) {
  const [pagina, setPagina] = useState(1)
  const [selecionado, setSelecionado] = useState<number | null>(null)
  const { resultado } = simulacao

  const saldo = resultado.valorRecebido - resultado.valorGasto
  const totalPaginas = Math.max(1, Math.ceil(resultado.premiados.length / POR_PAGINA))
  const visiveis = resultado.premiados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  return (
    <section aria-label="Resultado da simulação" className="space-y-5">
      <CabecalhoSimulacao simulacao={simulacao} totalConcursos={resultado.totalConcursos} />

      <dl className="grid gap-px overflow-hidden rounded-lg border border-hairline bg-hairline sm:grid-cols-3">
        <Montante nome="Gasto">{moeda.format(resultado.valorGasto)}</Montante>
        <Montante nome="Recebido">{moeda.format(resultado.valorRecebido)}</Montante>
        <Montante nome="Saldo">
          <span className={saldo >= 0 ? 'text-success' : 'text-danger'}>{moeda.format(saldo)}</span>
        </Montante>
      </dl>

      <AvisoSemPremio ocasioes={resultado.concursosSemPremioInformado} />

      <TabelaFaixas faixas={resultado.faixas} contagem="Concursos" />

      {resultado.premiados.length === 0 ? (
        <p className="text-sm text-ink-secondary">A aposta não teria sido premiada nesse período.</p>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className={rotulo}>Concursos premiados ({inteiro.format(resultado.premiados.length)})</h3>
            <Paginador pagina={pagina} total={totalPaginas} onChange={setPagina} />
          </div>

          <div className={caixaTabela}>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className={linhaCabecalho}>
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
