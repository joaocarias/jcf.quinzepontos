import { useState } from 'react'
import { inteiro, moeda, valor } from '../lib/formatos'
import type { SimulacaoMartingale } from '../lib/simulacoes'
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
const celula = 'tabular whitespace-nowrap px-2.5 py-2 text-right font-mono'
const cabecalho = 'whitespace-nowrap px-2.5 py-3 text-right font-medium'

export function ResultadoMartingale({ simulacao }: { simulacao: SimulacaoMartingale }) {
  const [pagina, setPagina] = useState(1)
  const [selecionado, setSelecionado] = useState<number | null>(null)
  const { resultado } = simulacao

  const saldo = resultado.valorRecebido - resultado.valorGasto
  // Do ciclo mais recente ao mais antigo, como as demais listas.
  const ciclos = [...resultado.ciclos].reverse()
  const totalPaginas = Math.max(1, Math.ceil(ciclos.length / POR_PAGINA))
  const visiveis = ciclos.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)
  const aberto = resultado.ciclos.length > resultado.ciclosConcluidos ? ciclos[0] : null

  return (
    <section aria-label="Resultado da simulação" className="space-y-5">
      <CabecalhoSimulacao simulacao={simulacao} totalConcursos={resultado.totalConcursos} />

      <dl className="grid gap-px overflow-hidden rounded-lg border border-hairline bg-hairline sm:grid-cols-3">
        <Montante nome="Valor gasto total">{moeda.format(resultado.valorGasto)}</Montante>
        <Montante nome="Recebido">{moeda.format(resultado.valorRecebido)}</Montante>
        <Montante nome="Saldo">
          <span className={saldo >= 0 ? 'text-success' : 'text-danger'}>{moeda.format(saldo)}</span>
        </Montante>
        <Montante nome="Ciclos concluídos">{inteiro.format(resultado.ciclosConcluidos)}</Montante>
        <Montante nome="Maior sequência sem prêmio">{inteiro.format(resultado.maiorSequenciaPerdas)}</Montante>
        <Montante nome="Maior aposta num concurso">{moeda.format(resultado.maiorAposta)}</Montante>
      </dl>

      {aberto && (
        <p className="rounded-md bg-danger-soft px-3 py-2.5 text-sm text-danger">
          O período terminou com um ciclo em aberto: {inteiro.format(aberto.apostas)}{' '}
          {aberto.apostas === 1 ? 'aposta' : 'apostas'} sem prêmio e {moeda.format(resultado.valorEmAberto)} ainda não
          recuperados.
        </p>
      )}

      <AvisoSemPremio ocasioes={resultado.concursosSemPremioInformado} />

      <TabelaFaixas faixas={resultado.faixas} contagem="Ciclos encerrados" />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className={rotulo}>Ciclos ({inteiro.format(ciclos.length)})</h3>
          <Paginador pagina={pagina} total={totalPaginas} onChange={setPagina} />
        </div>

        <div className={caixaTabela}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className={linhaCabecalho}>
                <th className="px-2.5 py-3 font-medium">Ciclo</th>
                <th className="px-2.5 py-3 font-medium">Concursos</th>
                <th className={cabecalho}>Apostas</th>
                <th className={cabecalho}>Última aposta (R$)</th>
                <th className={cabecalho}>Gasto (R$)</th>
                <th className={cabecalho}>Recebido (R$)</th>
                <th className={cabecalho}>Acertos</th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((ciclo) => (
                <tr
                  key={ciclo.ciclo}
                  onClick={() => setSelecionado(ciclo.concursoFinal)}
                  className="cursor-pointer border-b border-hairline-subtle last:border-0 hover:bg-overlay"
                >
                  <td className="tabular px-2.5 py-2 font-mono font-medium">
                    <button
                      type="button"
                      aria-label={`Ver detalhes do concurso ${ciclo.concursoFinal}, fim do ciclo ${ciclo.ciclo}`}
                      className="underline decoration-hairline-strong underline-offset-4 hover:decoration-selo"
                    >
                      {ciclo.ciclo}
                    </button>
                  </td>
                  <td className="tabular whitespace-nowrap px-2.5 py-2 font-mono text-ink-secondary">
                    {ciclo.concursoInicial === ciclo.concursoFinal
                      ? ciclo.concursoFinal
                      : `${ciclo.concursoInicial} a ${ciclo.concursoFinal}`}
                  </td>
                  <td className={celula}>{inteiro.format(ciclo.apostas)}</td>
                  <td className={celula}>{valor.format(ciclo.ultimaAposta)}</td>
                  <td className={celula}>{valor.format(ciclo.valorGasto)}</td>
                  <td className={celula}>{valor.format(ciclo.valorRecebido)}</td>
                  <td className={celula}>
                    {ciclo.acertos === null ? (
                      <span className="text-danger">em aberto</span>
                    ) : (
                      <Destaque acertos={ciclo.acertos}>{ciclo.acertos}</Destaque>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selecionado !== null && (
        <ConcursoModal key={selecionado} numero={selecionado} onFechar={() => setSelecionado(null)} />
      )}
    </section>
  )
}
