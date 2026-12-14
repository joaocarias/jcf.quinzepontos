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

export interface SimulacaoBase {
  simulacaoId: number
  dezenas: number[]
  concursoInicial: number
  concursoFinal: number
  dataInicial: string
  dataFinal: string
}

export interface CicloMartingale {
  ciclo: number
  concursoInicial: number
  concursoFinal: number
  dataFinal: string
  apostas: number
  ultimaAposta: number
  valorGasto: number
  valorRecebido: number
  acertos: number | null
}

export interface SimulacaoMartingale extends SimulacaoBase {
  resultado: {
    totalConcursos: number
    valorGasto: number
    valorRecebido: number
    concursosSemPremioInformado: number
    ciclosConcluidos: number
    maiorSequenciaPerdas: number
    maiorAposta: number
    valorEmAberto: number
    faixas: FaixaBacktest[]
    ciclos: CicloMartingale[]
  }
}

export interface Simulacao extends SimulacaoBase {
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

export interface RespostaSimulacao<T> {
  simulacao?: T
  erro?: string
}

export const simularBacktest = (token: string, pedido: PedidoBacktest) => simular<Simulacao>('backtest', token, pedido)

export const simularMartingale = (token: string, pedido: PedidoBacktest) =>
  simular<SimulacaoMartingale>('martingale', token, pedido)

async function simular<T>(rota: string, token: string, pedido: PedidoBacktest): Promise<RespostaSimulacao<T>> {
  const response = await fetch(`${API_BASE_URL}/api/lotofacil/simulacoes/${rota}`, {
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

  return { simulacao: (await response.json()) as T }
}

export type TipoSimulacao = 'Backtest' | 'Martingale'

/** Uma simulação salva. No Martingale, "premiados" conta ciclos encerrados. */
export interface SimulacaoResumo {
  id: number
  tipo: TipoSimulacao
  criadaEm: string
  dezenas: number[]
  concursoInicial: number
  concursoFinal: number
  totalConcursos: number
  valorGasto: number
  valorRecebido: number
  premiados: number
  maiorFaixa: number | null
  ciclosConcluidos: number | null
  maiorSequenciaPerdas: number | null
  maiorAposta: number | null
}

export async function listarSimulacoes(token: string, signal?: AbortSignal): Promise<SimulacaoResumo[]> {
  const response = await fetch(`${API_BASE_URL}/api/lotofacil/simulacoes`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  })

  if (response.status === 401) throw new SessaoExpiradaError()
  if (!response.ok) throw new Error(`Falha ao listar as simulações (${response.status})`)

  return (await response.json()) as SimulacaoResumo[]
}
