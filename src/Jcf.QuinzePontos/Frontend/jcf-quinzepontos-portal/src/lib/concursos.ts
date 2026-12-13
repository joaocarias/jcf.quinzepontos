import { SessaoExpiradaError } from './erros'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export const TAMANHO_PAGINA = 50

export interface Concurso {
  numero: number
  dataApuracao: string
  dezenas: number[]
  faixas: Faixa[]
}

export interface Faixa {
  faixa: number
  descricao: string
  ganhadores: number
  valorPremio: number
}

export interface PaginaConcursos {
  itens: Concurso[]
  pagina: number
  tamanho: number
  total: number
}

export interface FiltroConcursos {
  numero: string
  de: string
  ate: string
}

export interface ConcursoDetalhe {
  numero: number
  dataApuracao: string
  dezenas: number[]
  acumulado: boolean
  localSorteio: string | null
  municipioUFSorteio: string | null
  observacao: string | null
  valorArrecadado: number | null
  dataProximoConcurso: string | null
  valorEstimadoProximoConcurso: number | null
  valorAcumuladoProximoConcurso: number | null
  valorAcumuladoConcursoEspecial: number | null
  faixas: Faixa[]
  locaisGanhadores: { uf: string; municipio: string; ganhadores: number }[]
}

export { SessaoExpiradaError }

export async function buscarConcurso(token: string, numero: number, signal?: AbortSignal): Promise<ConcursoDetalhe> {
  const response = await fetch(`${API_BASE_URL}/api/lotofacil/concursos/${numero}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  })

  if (response.status === 401) throw new SessaoExpiradaError()
  if (!response.ok) throw new Error(`Falha ao buscar o concurso (${response.status})`)

  return (await response.json()) as ConcursoDetalhe
}

export async function buscarConcursos(
  token: string,
  pagina: number,
  filtro: FiltroConcursos,
  signal?: AbortSignal,
): Promise<PaginaConcursos> {
  const params = new URLSearchParams({ pagina: String(pagina), tamanho: String(TAMANHO_PAGINA) })
  for (const [chave, valor] of Object.entries(filtro)) {
    if (valor) params.set(chave, valor)
  }

  const response = await fetch(`${API_BASE_URL}/api/lotofacil/concursos?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  })

  if (response.status === 401) throw new SessaoExpiradaError()
  if (!response.ok) throw new Error(`Falha ao buscar concursos (${response.status})`)

  return (await response.json()) as PaginaConcursos
}
