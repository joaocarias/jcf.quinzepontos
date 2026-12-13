import { SessaoExpiradaError } from './erros'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export interface Usuario {
  id: string
  fullName: string
  email: string
  phoneNumber: string | null
  roles: string[]
  isActive: boolean
  createdAt: string
}

export interface NovoUsuario {
  fullName: string
  email: string
  phoneNumber: string | null
  password: string
  role: string
}

export async function listarUsuarios(token: string, signal?: AbortSignal): Promise<Usuario[]> {
  const response = await fetch(`${API_BASE_URL}/api/users`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  })

  if (response.status === 401) throw new SessaoExpiradaError()
  if (!response.ok) throw new Error(`Falha ao listar usuários (${response.status})`)

  return (await response.json()) as Usuario[]
}

/** Devolve as mensagens de erro da API; lista vazia significa que o usuário foi criado. */
export async function cadastrarUsuario(token: string, usuario: NovoUsuario): Promise<string[]> {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(usuario),
  })

  if (response.status === 401) throw new SessaoExpiradaError()
  if (response.ok) return []

  const data = await response.json().catch(() => null)
  // Regras de negócio vêm como lista; validação de campos, como objeto { campo: [mensagens] }.
  const erros: string[] = Array.isArray(data?.errors)
    ? data.errors
    : Object.values<string[]>(data?.errors ?? {}).flat()

  return erros.length ? erros : ['Não foi possível cadastrar o usuário.']
}
