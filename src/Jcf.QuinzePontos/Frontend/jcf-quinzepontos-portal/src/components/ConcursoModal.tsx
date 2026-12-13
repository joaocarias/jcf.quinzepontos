import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../lib/auth'
import { buscarConcurso, SessaoExpiradaError, type ConcursoDetalhe } from '../lib/concursos'
import { data, inteiro, moeda } from '../lib/formatos'
import { Dezenas } from './Dezenas'

const rotulo = 'text-xs font-medium uppercase tracking-wide text-ink-tertiary'

function Campo({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <div>
      <dt className={rotulo}>{nome}</dt>
      <dd className="tabular mt-1 font-mono text-sm text-ink">{children}</dd>
    </div>
  )
}

const valor = (quantia: number | null) => (quantia ? moeda.format(quantia) : '—')

function Conteudo({ concurso }: { concurso: ConcursoDetalhe }) {
  const local = [concurso.localSorteio, concurso.municipioUFSorteio].filter(Boolean).join(' · ')

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-6">
        <Dezenas numeros={concurso.dezenas} grande />
        <dl className="space-y-3">
          <Campo nome="Local do sorteio">{local || '—'}</Campo>
          <Campo nome="Arrecadado">{valor(concurso.valorArrecadado)}</Campo>
          {concurso.acumulado && (
            <span className="inline-block rounded-md bg-brass-soft px-2 py-0.5 text-xs font-medium text-brass">
              Acumulou
            </span>
          )}
        </dl>
      </section>

      <section>
        <h3 className={rotulo}>Rateio</h3>
        <table className="mt-2 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-hairline text-xs text-ink-tertiary">
              <th className="py-2 font-medium">Faixa</th>
              <th className="py-2 text-right font-medium">Ganhadores</th>
              <th className="py-2 text-right font-medium">Prêmio</th>
            </tr>
          </thead>
          <tbody>
            {concurso.faixas.map((faixa) => (
              <tr key={faixa.descricao} className="border-b border-hairline-subtle last:border-0">
                <td className="py-2">{faixa.descricao}</td>
                <td className="tabular py-2 text-right font-mono">{inteiro.format(faixa.ganhadores)}</td>
                <td className="tabular py-2 text-right font-mono">{moeda.format(faixa.valorPremio)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {concurso.locaisGanhadores.length > 0 && (
        <section>
          <h3 className={rotulo}>Onde saíram os 15 acertos</h3>
          <ul className="mt-2 text-sm">
            {concurso.locaisGanhadores.map((item, indice) => (
              <li key={indice} className="flex justify-between gap-4 border-b border-hairline-subtle py-1.5 last:border-0">
                <span>{[item.municipio, item.uf].filter(Boolean).join(', ') || 'Não informado'}</span>
                <span className="tabular font-mono text-ink-secondary">{inteiro.format(item.ganhadores)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h3 className={rotulo}>Próximo concurso</h3>
        <dl className="mt-3 grid grid-cols-2 gap-4">
          <Campo nome="Data">
            {concurso.dataProximoConcurso ? data.format(new Date(concurso.dataProximoConcurso)) : '—'}
          </Campo>
          <Campo nome="Prêmio estimado">{valor(concurso.valorEstimadoProximoConcurso)}</Campo>
          <Campo nome="Acumulado">{valor(concurso.valorAcumuladoProximoConcurso)}</Campo>
          <Campo nome="Acumulado do especial">{valor(concurso.valorAcumuladoConcursoEspecial)}</Campo>
        </dl>
      </section>

      {concurso.observacao && (
        <section>
          <h3 className={rotulo}>Observação</h3>
          <p className="mt-2 text-sm text-ink-secondary">{concurso.observacao}</p>
        </section>
      )}
    </div>
  )
}

/** Usa o <dialog> nativo: prende o foco, fecha com Esc e devolve o foco a quem abriu. */
export function ConcursoModal({ numero, onFechar }: { numero: number; onFechar: () => void }) {
  const { session, signOut } = useAuth()
  const dialog = useRef<HTMLDialogElement>(null)
  const [concurso, setConcurso] = useState<ConcursoDetalhe | null>(null)
  const [erro, setErro] = useState(false)
  const token = session?.token

  useEffect(() => {
    const elemento = dialog.current
    if (elemento && !elemento.open) elemento.showModal()
  }, [])

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()

    buscarConcurso(token, numero, controller.signal)
      .then(setConcurso)
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error instanceof SessaoExpiradaError) signOut()
        else setErro(true)
      })

    return () => controller.abort()
    // signOut muda de identidade junto com a sessão, que já está representada pelo token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, numero])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="concurso-titulo"
      onClose={onFechar}
      // Um clique no fundo tem o próprio <dialog> como alvo; no conteúdo, um filho dele.
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
      className="m-auto max-h-[85vh] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto rounded-lg border border-hairline-strong bg-surface p-0 text-ink backdrop:bg-black/60"
    >
      <div className="p-6">
        <header className="mb-6 flex items-start justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 id="concurso-titulo" className="font-display text-xl font-semibold">
              Concurso {numero}
            </h2>
            {concurso && (
              <p className="tabular mt-1 font-mono text-sm text-ink-secondary">
                {data.format(new Date(concurso.dataApuracao))}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="rounded-md border border-hairline px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink"
          >
            Fechar
          </button>
        </header>

        {erro ? (
          <p role="alert" className="text-sm text-danger">
            Não foi possível carregar este concurso. Feche e tente novamente.
          </p>
        ) : concurso ? (
          <Conteudo concurso={concurso} />
        ) : (
          <p className="text-sm text-ink-secondary">Carregando concurso...</p>
        )}
      </div>
    </dialog>
  )
}
