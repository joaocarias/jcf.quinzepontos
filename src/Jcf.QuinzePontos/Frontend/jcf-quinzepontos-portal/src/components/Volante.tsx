const DEZENAS = Array.from({ length: 25 }, (_, indice) => indice + 1)

/** O volante da Lotofácil: 25 dezenas em 5 colunas. */
export function Volante({
  marcadas,
  maximo,
  onAlternar,
}: {
  marcadas: ReadonlySet<number>
  maximo: number
  onAlternar: (dezena: number) => void
}) {
  return (
    <div role="group" aria-label="Volante" className="grid w-max grid-cols-5 gap-2">
      {DEZENAS.map((dezena) => {
        const marcada = marcadas.has(dezena)
        return (
          <button
            key={dezena}
            type="button"
            aria-pressed={marcada}
            disabled={!marcada && marcadas.size >= maximo}
            onClick={() => onAlternar(dezena)}
            className={`tabular h-11 w-11 rounded-full border font-mono text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-selo disabled:cursor-not-allowed disabled:opacity-35 ${
              marcada
                ? 'border-selo bg-selo font-medium text-white'
                : 'border-hairline bg-control text-ink-secondary hover:border-hairline-strong hover:text-ink'
            }`}
          >
            {String(dezena).padStart(2, '0')}
          </button>
        )
      })}
    </div>
  )
}
