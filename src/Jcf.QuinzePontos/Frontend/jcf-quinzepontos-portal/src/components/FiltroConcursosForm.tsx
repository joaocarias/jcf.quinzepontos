import { useState, type FormEvent } from 'react'
import type { FiltroConcursos } from '../lib/concursos'

export const FILTRO_VAZIO: FiltroConcursos = { numero: '', de: '', ate: '' }

const campo =
  'rounded-md border border-hairline bg-control px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-muted outline-none transition-colors focus:border-selo'
const rotulo = 'text-xs font-medium uppercase tracking-wide text-ink-tertiary'

export function FiltroConcursosForm({
  inicial,
  onAplicar,
}: {
  inicial: FiltroConcursos
  onAplicar: (filtro: FiltroConcursos) => void
}) {
  const [filtro, setFiltro] = useState(inicial)
  const periodoInvalido = filtro.de !== '' && filtro.ate !== '' && filtro.de > filtro.ate
  const temFiltro = Object.values(filtro).some(Boolean) || Object.values(inicial).some(Boolean)

  const alterar = (chave: keyof FiltroConcursos, valor: string) => setFiltro((atual) => ({ ...atual, [chave]: valor }))

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!periodoInvalido) onAplicar(filtro)
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-hairline bg-surface p-4">
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1.5">
          <span className={rotulo}>Concurso</span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={filtro.numero}
            onChange={(event) => alterar('numero', event.target.value.replace(/\D/g, ''))}
            placeholder="Número"
            className={`${campo} w-32`}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={rotulo}>Sorteio de</span>
          <input type="date" value={filtro.de} onChange={(event) => alterar('de', event.target.value)} className={campo} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={rotulo}>Até</span>
          <input
            type="date"
            value={filtro.ate}
            min={filtro.de || undefined}
            aria-invalid={periodoInvalido}
            onChange={(event) => alterar('ate', event.target.value)}
            className={campo}
          />
        </label>
        <button
          type="submit"
          disabled={periodoInvalido}
          className="rounded-md bg-selo px-5 py-2 font-display text-sm font-semibold tracking-wide text-white transition-colors hover:bg-selo-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          Filtrar
        </button>
        {temFiltro && (
          <button
            type="button"
            onClick={() => {
              setFiltro(FILTRO_VAZIO)
              onAplicar(FILTRO_VAZIO)
            }}
            className="rounded-md border border-hairline px-3 py-2 text-sm text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink"
          >
            Limpar
          </button>
        )}
      </div>
      {periodoInvalido && (
        <p role="alert" className="mt-3 text-sm text-danger">
          A data inicial deve ser anterior ou igual à data final.
        </p>
      )}
    </form>
  )
}
