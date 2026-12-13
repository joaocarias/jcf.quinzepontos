export function Dezenas({ numeros, grande = false }: { numeros: number[]; grande?: boolean }) {
  const tamanho = grande ? 'h-9 w-9 text-sm' : 'h-5 w-5 text-[10px]'

  return (
    <ul className={grande ? 'grid w-fit grid-cols-5 gap-2' : 'grid w-max grid-cols-[repeat(8,1.25rem)] gap-0.5'}>
      {numeros.map((numero) => (
        <li
          key={numero}
          className={`tabular flex items-center justify-center rounded-full border border-hairline-strong font-mono text-ink ${tamanho}`}
        >
          {String(numero).padStart(2, '0')}
        </li>
      ))}
    </ul>
  )
}
