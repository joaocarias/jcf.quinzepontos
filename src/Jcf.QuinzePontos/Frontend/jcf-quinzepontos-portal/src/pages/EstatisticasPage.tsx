import { useEffect, useMemo, useState } from 'react'
import { Destaque, Montante, Paginador, caixaTabela, linhaCabecalho, rotulo } from '../components/PartesSimulacao'
import { useAuth } from '../lib/auth'
import { SessaoExpiradaError } from '../lib/erros'
import { data, inteiro, valor } from '../lib/formatos'
import { listarSimulacoes, type SimulacaoResumo, type TipoSimulacao } from '../lib/simulacoes'

const POR_PAGINA = 50
const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const percentual = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 })

type Filtro = 'Todas' | TipoSimulacao
type Ordem = 'recentes' | 'retorno'

const celula = 'tabular whitespace-nowrap px-2.5 py-2 text-right font-mono'
const cabecalho = 'whitespace-nowrap px-2.5 py-3 text-right font-medium'

/** Quanto voltou de cada real apostado, menos o próprio real: 0% empata, -100% perde tudo. */
const retorno = (s: { valorGasto: number; valorRecebido: number }) =>
  s.valorGasto > 0 ? s.valorRecebido / s.valorGasto - 1 : 0

const corSaldo = (n: number) => (n > 0 ? 'text-success' : n < 0 ? 'text-danger' : '')

function Alternador<T extends string>({
  nome,
  opcoes,
  atual,
  onChange,
}: {
  nome: string
  opcoes: { valor: T; rotulo: string }[]
  atual: T
  onChange: (valor: T) => void
}) {
  return (
    <div role="group" aria-label={nome} className="inline-flex rounded-md border border-hairline p-0.5">
      {opcoes.map((opcao) => (
        <button
          key={opcao.valor}
          type="button"
          aria-pressed={atual === opcao.valor}
          onClick={() => onChange(opcao.valor)}
          className={`rounded px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-selo ${
            atual === opcao.valor ? 'bg-selo-soft text-selo' : 'text-ink-secondary hover:text-ink'
          }`}
        >
          {opcao.rotulo}
        </button>
      ))}
    </div>
  )
}

export default function EstatisticasPage() {
  const { session, signOut } = useAuth()
  const [simulacoes, setSimulacoes] = useState<SimulacaoResumo[] | null>(null)
  const [erro, setErro] = useState(false)
  const [versao, setVersao] = useState(0)
  const [filtro, setFiltro] = useState<Filtro>('Todas')
  const [ordem, setOrdem] = useState<Ordem>('recentes')
  const [pagina, setPagina] = useState(1)
  const token = session?.token

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    setErro(false)

    listarSimulacoes(token, controller.signal)
      .then(setSimulacoes)
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error instanceof SessaoExpiradaError) signOut()
        else setErro(true)
      })

    return () => controller.abort()
    // signOut muda de identidade junto com a sessão, que já está representada pelo token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, versao])

  const lista = useMemo(() => {
    const filtradas = (simulacoes ?? []).filter((s) => filtro === 'Todas' || s.tipo === filtro)
    return ordem === 'retorno' ? [...filtradas].sort((a, b) => retorno(b) - retorno(a)) : filtradas
  }, [simulacoes, filtro, ordem])

  const resumo = useMemo(() => {
    const backtests = lista.filter((s) => s.tipo === 'Backtest').length
    const concursos = lista.reduce((t, s) => t + s.totalConcursos, 0)
    // Cada ciclo do Martingale termina num concurso premiado, então os dois tipos contam igual aqui.
    const premiados = lista.reduce((t, s) => t + s.premiados, 0)
    const maiorFaixa = Math.max(0, ...lista.map((s) => s.maiorFaixa ?? 0))
    const comMaiorFaixa = lista.filter((s) => s.maiorFaixa === maiorFaixa).length
    const mediaDezenas = lista.length ? lista.reduce((t, s) => t + s.dezenas.length, 0) / lista.length : 0

    const vezes = new Map<number, number>()
    for (const s of lista) for (const d of s.dezenas) vezes.set(d, (vezes.get(d) ?? 0) + 1)
    const maisEscolhidas = [...vezes].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 5).map(([d]) => d)

    const sequencias = lista.map((s) => s.maiorSequenciaPerdas).filter((n): n is number => n !== null)
    const maiorSequencia = sequencias.length ? Math.max(...sequencias) : null

    return {
      backtests,
      martingales: lista.length - backtests,
      concursos,
      taxa: concursos ? premiados / concursos : 0,
      maiorFaixa,
      comMaiorFaixa,
      mediaDezenas,
      maisEscolhidas,
      maiorSequencia,
    }
  }, [lista])

  const totalPaginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA))
  const visiveis = lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  return (
    <div className="max-w-5xl space-y-6">
      <header>
        <h1 className="font-display text-xl font-semibold">Estatísticas</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
          Compare as simulações que você salvou no Backtest e no Martingale: quanto cada uma gastou, quanto recebeu e o
          retorno sobre o valor apostado.
        </p>
      </header>

      {erro ? (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger-soft p-8 text-sm text-danger">
          <p>Não foi possível carregar as simulações.</p>
          <button type="button" className="mt-3 font-medium underline" onClick={() => setVersao((n) => n + 1)}>
            Tentar novamente
          </button>
        </div>
      ) : !simulacoes ? (
        <div className="rounded-lg border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
          Carregando simulações...
        </div>
      ) : simulacoes.length === 0 ? (
        <div className="rounded-lg border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
          Nenhuma simulação salva ainda. Faça uma no Backtest de Apostas ou no Martingale.
        </div>
      ) : (
        <>
          <Alternador
            nome="Tipo de simulação"
            opcoes={[
              { valor: 'Todas', rotulo: 'Todas' },
              { valor: 'Backtest', rotulo: 'Backtest' },
              { valor: 'Martingale', rotulo: 'Martingale' },
            ]}
            atual={filtro}
            onChange={(f) => {
              setFiltro(f)
              setPagina(1)
            }}
          />

          <dl className="grid gap-px overflow-hidden rounded-lg border border-hairline bg-hairline sm:grid-cols-3">
            <Montante nome="Simulações">
              {inteiro.format(lista.length)}{' '}
              <span className="text-sm text-ink-tertiary">
                {inteiro.format(resumo.backtests)} backtest · {inteiro.format(resumo.martingales)} martingale
              </span>
            </Montante>
            <Montante nome="Concursos simulados">{inteiro.format(resumo.concursos)}</Montante>
            <Montante nome="Concursos com prêmio">
              {percentual.format(resumo.taxa)}{' '}
              <span className="text-sm text-ink-tertiary">1 a cada {resumo.taxa ? decimal.format(1 / resumo.taxa) : '—'}</span>
            </Montante>
            <Montante nome="Maior faixa atingida">
              {resumo.maiorFaixa ? (
                <>
                  <Destaque acertos={resumo.maiorFaixa}>{resumo.maiorFaixa} acertos</Destaque>{' '}
                  <span className="text-sm text-ink-tertiary">
                    em {inteiro.format(resumo.comMaiorFaixa)} {resumo.comMaiorFaixa === 1 ? 'simulação' : 'simulações'}
                  </span>
                </>
              ) : (
                '—'
              )}
            </Montante>
            <Montante nome="Dezenas mais escolhidas">
              <span className="tracking-wide">
                {resumo.maisEscolhidas.map((d) => String(d).padStart(2, '0')).join(' ')}
              </span>
              <span className="block text-sm text-ink-tertiary">média de {decimal.format(resumo.mediaDezenas)} por aposta</span>
            </Montante>
            <Montante nome="Maior sequência sem prêmio">
              {resumo.maiorSequencia === null ? (
                <span className="text-sm text-ink-tertiary">só no Martingale</span>
              ) : (
                <>
                  {inteiro.format(resumo.maiorSequencia)}{' '}
                  <span className="text-sm text-ink-tertiary">concursos seguidos</span>
                </>
              )}
            </Montante>
          </dl>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className={rotulo}>Simulações</h2>
                <Alternador
                  nome="Ordem"
                  opcoes={[
                    { valor: 'recentes', rotulo: 'Mais recentes' },
                    { valor: 'retorno', rotulo: 'Melhor retorno' },
                  ]}
                  atual={ordem}
                  onChange={(o) => {
                    setOrdem(o)
                    setPagina(1)
                  }}
                />
              </div>
              <Paginador pagina={pagina} total={totalPaginas} onChange={setPagina} />
            </div>

            {lista.length === 0 ? (
              <div className="rounded-lg border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
                Nenhuma simulação desse tipo.
              </div>
            ) : (
              <div className={caixaTabela}>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className={linhaCabecalho}>
                      <th className="px-2.5 py-3 font-medium">Nº</th>
                      <th className="px-2.5 py-3 font-medium">Tipo</th>
                      <th className="px-2.5 py-3 font-medium">Data</th>
                      <th className={cabecalho}>Dezenas</th>
                      <th className="whitespace-nowrap px-2.5 py-3 font-medium">Concursos</th>
                      <th className={cabecalho}>Maior faixa</th>
                      <th className={cabecalho}>Gasto (R$)</th>
                      <th className={cabecalho}>Saldo (R$)</th>
                      <th className={cabecalho}>Retorno</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visiveis.map((s) => {
                      const saldoSimulacao = s.valorRecebido - s.valorGasto
                      return (
                        <tr key={s.id} className="border-b border-hairline-subtle last:border-0">
                          <td className="tabular px-2.5 py-2 font-mono font-medium">{s.id}</td>
                          <td className="px-2.5 py-2">{s.tipo}</td>
                          <td className="tabular whitespace-nowrap px-2.5 py-2 font-mono text-ink-secondary">
                            {data.format(new Date(s.criadaEm))}
                          </td>
                          <td className={celula} title={s.dezenas.map((d) => String(d).padStart(2, '0')).join(' ')}>
                            {s.dezenas.length}
                          </td>
                          <td className="tabular whitespace-nowrap px-2.5 py-2 font-mono text-ink-secondary">
                            {s.concursoInicial} a {s.concursoFinal}
                          </td>
                          <td className={celula}>
                            {s.maiorFaixa === null ? '—' : <Destaque acertos={s.maiorFaixa}>{s.maiorFaixa}</Destaque>}
                          </td>
                          <td className={celula}>{valor.format(s.valorGasto)}</td>
                          <td className={`${celula} ${corSaldo(saldoSimulacao)}`}>{valor.format(saldoSimulacao)}</td>
                          <td className={`${celula} ${corSaldo(saldoSimulacao)}`}>{percentual.format(retorno(s))}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <p className="text-xs text-ink-tertiary">
            Retorno é o recebido dividido pelo gasto, menos 100%: 0% empata e −100% perde tudo. Passe o mouse sobre a
            quantidade de dezenas para ver quais foram marcadas.
          </p>
        </>
      )}
    </div>
  )
}
