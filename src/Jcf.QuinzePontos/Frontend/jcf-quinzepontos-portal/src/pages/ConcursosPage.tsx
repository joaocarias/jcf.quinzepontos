import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ConcursoModal } from '../components/ConcursoModal'
import { Dezenas } from '../components/Dezenas'
import { FiltroConcursosForm } from '../components/FiltroConcursosForm'
import { useAuth } from '../lib/auth'
import { buscarConcursos, SessaoExpiradaError, type Concurso, type FiltroConcursos, type PaginaConcursos } from '../lib/concursos'
import { data, inteiro, moeda } from '../lib/formatos'

function descreverTotal(total: number, filtrado: boolean) {
  const nome = total === 1 ? 'concurso' : 'concursos'
  const estado = filtrado ? 'encontrado' : 'registrado'
  return `${nome} ${total === 1 ? estado : `${estado}s`}`
}

// Na numeração da Caixa, a faixa 1 é a de 15 acertos e a faixa 5 a de 11.
const ACERTOS = [15, 14, 13, 12, 11]
const faixaDe = (acertos: number) => 16 - acertos

function Premio({ concurso, acertos }: { concurso: Concurso; acertos: number }) {
  const premio = concurso.faixas.find((item) => item.faixa === faixaDe(acertos))

  if (!premio) return <span className="text-ink-muted">—</span>

  // Só o prêmio principal acumula.
  if (acertos === 15 && premio.ganhadores === 0) {
    return <span className="rounded-md bg-brass-soft px-2 py-0.5 text-xs font-medium text-brass">Acumulou</span>
  }

  return (
    <>
      <p className="tabular font-mono text-xs text-ink">{moeda.format(premio.valorPremio)}</p>
      <p className="text-xs text-ink-tertiary">
        {inteiro.format(premio.ganhadores)} {premio.ganhadores === 1 ? 'ganhador' : 'ganhadores'}
      </p>
    </>
  )
}

function Paginacao({
  pagina,
  totalPaginas,
  desabilitada,
  onChange,
}: {
  pagina: number
  totalPaginas: number
  desabilitada: boolean
  onChange: (pagina: number) => void
}) {
  const botao =
    'rounded-md border border-hairline px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink focus-visible:border-selo focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="flex items-center gap-2">
      <button type="button" className={botao} disabled={desabilitada || pagina <= 1} onClick={() => onChange(1)}>
        Mais recentes
      </button>
      <button type="button" className={botao} disabled={desabilitada || pagina <= 1} onClick={() => onChange(pagina - 1)}>
        Anterior
      </button>
      <span className="tabular px-2 font-mono text-xs text-ink-tertiary">
        {pagina} / {totalPaginas}
      </span>
      <button
        type="button"
        className={botao}
        disabled={desabilitada || pagina >= totalPaginas}
        onClick={() => onChange(pagina + 1)}
      >
        Próxima
      </button>
    </div>
  )
}

export default function ConcursosPage({ titulo }: { titulo: string }) {
  const { session, signOut } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const pagina = Math.max(1, Math.trunc(Number(searchParams.get('pagina'))) || 1)

  const numero = searchParams.get('numero') ?? ''
  const de = searchParams.get('de') ?? ''
  const ate = searchParams.get('ate') ?? ''
  const filtrado = Boolean(numero || de || ate)

  const [dados, setDados] = useState<PaginaConcursos | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [tentativa, setTentativa] = useState(0)
  const [selecionado, setSelecionado] = useState<number | null>(null)

  const token = session?.token

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    setCarregando(true)
    setErro(false)

    buscarConcursos(token, pagina, { numero, de, ate }, controller.signal)
      .then((resultado) => {
        setDados(resultado)
        setCarregando(false)
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error instanceof SessaoExpiradaError) {
          signOut()
          return
        }
        setErro(true)
        setCarregando(false)
      })

    return () => controller.abort()
    // signOut muda de identidade junto com a sessão, que já está representada pelo token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, pagina, numero, de, ate, tentativa])

  const totalPaginas = dados ? Math.max(1, Math.ceil(dados.total / dados.tamanho)) : 1
  const irPara = (destino: number) =>
    setSearchParams((atuais) => {
      const proximos = new URLSearchParams(atuais)
      if (destino === 1) proximos.delete('pagina')
      else proximos.set('pagina', String(destino))
      return proximos
    })

  // Aplicar um filtro sempre volta à primeira página.
  const aplicarFiltro = (filtro: FiltroConcursos) =>
    setSearchParams(Object.fromEntries(Object.entries(filtro).filter(([, valor]) => valor)))

  const paginacao = <Paginacao pagina={pagina} totalPaginas={totalPaginas} desabilitada={carregando} onChange={irPara} />

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-semibold">{titulo}</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {dados
              ? `${inteiro.format(dados.total)} ${descreverTotal(dados.total, filtrado)}, do mais recente ao mais antigo.`
              : 'Concursos registrados, do mais recente ao mais antigo.'}
          </p>
        </div>
        {paginacao}
      </header>

      <FiltroConcursosForm key={`${numero}|${de}|${ate}`} inicial={{ numero, de, ate }} onAplicar={aplicarFiltro} />

      {erro ? (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger-soft p-8 text-sm text-danger">
          <p>Não foi possível carregar os concursos.</p>
          <button type="button" className="mt-3 font-medium underline" onClick={() => setTentativa((n) => n + 1)}>
            Tentar novamente
          </button>
        </div>
      ) : !dados || dados.itens.length === 0 ? (
        <div className="rounded-lg border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
          {carregando
            ? 'Carregando concursos...'
            : filtrado
              ? 'Nenhum concurso coletado atende a esses filtros.'
              : 'Nenhum concurso nesta página.'}
        </div>
      ) : (
        <>
          <div
            aria-busy={carregando}
            className={`overflow-x-auto rounded-lg border border-hairline bg-surface ${carregando ? 'opacity-60' : ''}`}
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-hairline text-xs uppercase tracking-wide text-ink-tertiary">
                  <th className="px-2 py-3 font-medium">Concurso</th>
                  <th className="px-2 py-3 font-medium">Sorteio</th>
                  <th className="px-2 py-3 font-medium">Dezenas</th>
                  {ACERTOS.map((acertos) => (
                    <th key={acertos} className="whitespace-nowrap px-2 py-3 text-right font-medium">
                      {acertos} acertos
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dados.itens.map((concurso) => (
                  <tr
                    key={concurso.numero}
                    onClick={() => setSelecionado(concurso.numero)}
                    className="cursor-pointer border-b border-hairline-subtle last:border-0 hover:bg-overlay"
                  >
                    <td className="tabular px-2 py-2.5 font-mono font-medium">
                      {/* O botão dá acesso por teclado; o clique dele sobe até a linha. */}
                      <button
                        type="button"
                        aria-label={`Ver detalhes do concurso ${concurso.numero}`}
                        className="underline decoration-hairline-strong underline-offset-4 hover:decoration-selo"
                      >
                        {concurso.numero}
                      </button>
                    </td>
                    <td className="tabular px-2 py-2.5 font-mono text-ink-secondary">
                      {data.format(new Date(concurso.dataApuracao))}
                    </td>
                    <td className="px-2 py-2.5">
                      <Dezenas numeros={concurso.dezenas} />
                    </td>
                    {ACERTOS.map((acertos) => (
                      <td key={acertos} className="whitespace-nowrap px-2 py-2.5 text-right">
                        <Premio concurso={concurso} acertos={acertos} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end">{paginacao}</div>
        </>
      )}

      {selecionado !== null && (
        <ConcursoModal key={selecionado} numero={selecionado} onFechar={() => setSelecionado(null)} />
      )}
    </div>
  )
}
