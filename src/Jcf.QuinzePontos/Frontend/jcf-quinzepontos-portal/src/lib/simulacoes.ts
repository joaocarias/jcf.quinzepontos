import { SessaoExpiradaError } from './erros'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export const MINIMO_DEZENAS = 15
export const MAXIMO_DEZENAS = 20

export interface PedidoBacktest {
  dezenas: number[]
  concursoInicial: number | null
  concursoFinal: number | null
  dataInicial: string | null
  dataFinal: string | null
}

export interface FaixaBacktest {
  acertos: number
  concursos: number
  cotas: number
}

export interface ConcursoPremiado {
  numero: number
  data: string
  acertos: number
  valorRecebido: number
}

export interface Simulacao {
  simulacaoId: number
  dezenas: number[]
  concursoInicial: number
  concursoFinal: number
  dataInicial: string
  dataFinal: string
  resultado: {
    totalConcursos: number
    valorGasto: number
    valorRecebido: number
    concursosSemPremioInformado: number
    faixas: FaixaBacktest[]
    premiados: ConcursoPremiado[]
  }
}

/** Quantas combinações de 15 dezenas uma aposta cobre: o multiplicador do preço. */
export function combinacoesDe15(marcadas: number) {
  let total = 1
  for (let i = 1; i <= marcadas - 15; i++) total = (total * (15 + i)) / i
  return marcadas < 15 ? 0 : total
}

export async function simularBacktest(token: string, pedido: PedidoBacktest): Promise<{ simulacao?: Simulacao; erro?: string }> {
  const response = await fetch(`${API_BASE_URL}/api/lotofacil/simulacoes/backtest`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(pedido),
  })

  if (response.status === 401) throw new SessaoExpiradaError()

  if (response.status === 400) {
    const corpo = (await response.json()) as { errors?: unknown }
    const mensagem = Array.isArray(corpo.errors) ? String(corpo.errors[0]) : 'Confira os dados informados.'
    return { erro: mensagem }
  }

  if (!response.ok) throw new Error(`Falha ao simular (${response.status})`)

  return { simulacao: (await response.json()) as Simulacao }
}
