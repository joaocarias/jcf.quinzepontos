import { useEffect, useState, type FormEvent } from 'react'
import { ResultadoBacktest } from '../components/ResultadoBacktest'
import { Volante } from '../components/Volante'
import { useAuth } from '../lib/auth'
import { buscarConcursos } from '../lib/concursos'
import { SessaoExpiradaError } from '../lib/erros'
import { inteiro } from '../lib/formatos'
import {
  combinacoesDe15,
  MAXIMO_DEZENAS,
  MINIMO_DEZENAS,
  simularBacktest,
  type Simulacao,
} from '../lib/simulacoes'

const campo =
  'w-full rounded-md border border-hairline bg-control px-3 py-2 text-sm text-ink placeholder:text-ink-muted outline-none transition-colors focus:border-selo'
const rotulo = 'text-xs font-medium uppercase tracking-wide text-ink-tertiary'

function instrucao(marcadas: number) {
  if (marcadas < MINIMO_DEZENAS) {
    return `${marcadas} marcadas. Marque pelo menos ${MINIMO_DEZENAS} (até ${MAXIMO_DEZENAS}).`
  }
  const apostas = combinacoesDe15(marcadas)
  return apostas === 1
    ? `${marcadas} marcadas: uma aposta simples por concurso.`
    : `${marcadas} marcadas: equivale a ${inteiro.format(apostas)} apostas de 15 por concurso.`
}

export default function BacktestPage() {
  const { session, signOut } = useAuth()
  const [marcadas, setMarcadas] = useState<ReadonlySet<number>>(new Set())
  const [periodo, setPeriodo] = useState({ concursoInicial: '1', concursoFinal: '', dataInicial: '', dataFinal: '' })
  const [simulacao, setSimulacao] = useState<Simulacao | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [simulando, setSimulando] = useState(false)

  const completa = marcadas.size >= MINIMO_DEZENAS
  const token = session?.token

  // A lista vem do mais recente ao mais antigo: o primeiro item é o último concurso cadastrado.
  useEffect(() => {
    if (!token) return
    const controller = new AbortController()

    buscarConcursos(token, 1, { numero: '', de: '', ate: '' }, controller.signal)
      .then(({ itens }) => {
        const ultimo = itens[0]?.numero
        // Não sobrescreve o que já tiver sido digitado enquanto a resposta não chegava.
        if (ultimo) setPeriodo((atual) => ({ ...atual, concursoFinal: atual.concursoFinal || String(ultimo) }))
      })
      .catch((falha) => {
        // Sem o último concurso o campo fica em branco, que também simula até o fim.
        if (!controller.signal.aborted && falha instanceof SessaoExpiradaError) signOut()
      })

    return () => controller.abort()
    // signOut muda de identidade junto com a sessão, que já está representada pelo token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const alternar = (dezena: number) =>
    setMarcadas((atuais) => {
      const proximas = new Set(atuais)
      if (!proximas.delete(dezena)) proximas.add(dezena)
      return proximas
    })

  const entrada = (chave: keyof typeof periodo) => ({
    id: chave,
    value: periodo[chave],
    className: campo,
    onChange: (event: { target: { value: string } }) => setPeriodo({ ...periodo, [chave]: event.target.value }),
  })

  async function simular(event: FormEvent) {
    event.preventDefault()
    if (!session || !completa) return
    setErro(null)
    setSimulando(true)

    try {
      const resposta = await simularBacktest(session.token, {
        dezenas: [...marcadas],
        concursoInicial: periodo.concursoInicial ? Number(periodo.concursoInicial) : null,
        concursoFinal: periodo.concursoFinal ? Number(periodo.concursoFinal) : null,
        dataInicial: periodo.dataInicial || null,
        dataFinal: periodo.dataFinal || null,
      })
      setSimulacao(resposta.simulacao ?? null)
      setErro(resposta.erro ?? null)
    } catch (falha) {
      if (falha instanceof SessaoExpiradaError) signOut()
      else setErro('Não foi possível simular. Tente novamente.')
    } finally {
      setSimulando(false)
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <header>
        <h1 className="font-display text-xl font-semibold">Backtest de Apostas</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
          Descubra como uma aposta teria se saído nos concursos já sorteados. Marque as dezenas, escolha o período e veja
          quantas vezes ela faria de 11 a 15 acertos, quanto você teria gasto e quanto teria recebido. Cada simulação
          fica salva para comparação.
        </p>
        <p className="mt-2 max-w-2xl text-xs text-ink-tertiary">
          Considera o preço da aposta e os prêmios da época de cada concurso. Resultados passados não indicam os
          próximos sorteios.
        </p>
      </header>

      <form onSubmit={simular} className="flex flex-wrap items-start gap-8 rounded-lg border border-hairline bg-surface p-6">
        <div className="space-y-3">
          <Volante marcadas={marcadas} maximo={MAXIMO_DEZENAS} onAlternar={alternar} />
          <button
            type="button"
            disabled={marcadas.size === 0}
            onClick={() => setMarcadas(new Set())}
            className="text-xs font-medium text-ink-secondary underline underline-offset-4 hover:text-ink disabled:opacity-40"
          >
            Limpar volante
          </button>
        </div>

        <div className="min-w-64 flex-1 space-y-5">
          <p aria-live="polite" className="tabular font-mono text-sm text-ink">
            {instrucao(marcadas.size)}
          </p>

          <fieldset className="space-y-3">
            <legend className={rotulo}>Período</legend>
            <p className="text-xs text-ink-tertiary">Vem com todos os concursos coletados. Ajuste o intervalo ou filtre por data.</p>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1.5 text-xs text-ink-tertiary">
                <span>Do concurso</span>
                <input type="number" min={1} {...entrada('concursoInicial')} />
              </label>
              <label className="space-y-1.5 text-xs text-ink-tertiary">
                <span>Ao concurso</span>
                <input type="number" min={1} {...entrada('concursoFinal')} />
              </label>
              <label className="space-y-1.5 text-xs text-ink-tertiary">
                <span>Sorteios de</span>
                <input type="date" {...entrada('dataInicial')} />
              </label>
              <label className="space-y-1.5 text-xs text-ink-tertiary">
                <span>Até</span>
                <input type="date" {...entrada('dataFinal')} />
              </label>
            </div>
          </fieldset>

          {erro && (
            <p role="alert" className="rounded-md border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger">
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={!completa || simulando}
            className="rounded-md bg-selo px-6 py-2.5 font-display text-sm font-semibold tracking-wide text-white transition-colors hover:bg-selo-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {simulando ? 'Simulando...' : 'Simular'}
          </button>
        </div>
      </form>

      {simulacao && <ResultadoBacktest key={simulacao.simulacaoId} simulacao={simulacao} />}
    </div>
  )
}
