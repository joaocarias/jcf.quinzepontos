import { useEffect, useState } from 'react'
import { NovoUsuarioModal } from '../components/NovoUsuarioModal'
import { RoleBadge } from '../components/RoleBadge'
import { useAuth } from '../lib/auth'
import { SessaoExpiradaError } from '../lib/erros'
import { listarUsuarios, type Usuario } from '../lib/usuarios'

const data = new Intl.DateTimeFormat('pt-BR')

export default function UsersPage() {
  const { session, signOut } = useAuth()
  const [usuarios, setUsuarios] = useState<Usuario[] | null>(null)
  const [erro, setErro] = useState(false)
  const [versao, setVersao] = useState(0)
  const [cadastrando, setCadastrando] = useState(false)
  const [criado, setCriado] = useState<string | null>(null)
  const token = session?.token

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    setErro(false)

    listarUsuarios(token, controller.signal)
      .then(setUsuarios)
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error instanceof SessaoExpiradaError) signOut()
        else setErro(true)
      })

    return () => controller.abort()
    // signOut muda de identidade junto com a sessão, que já está representada pelo token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, versao])

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-semibold">Usuários</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {usuarios
              ? `${usuarios.length} ${usuarios.length === 1 ? 'usuário cadastrado' : 'usuários cadastrados'}.`
              : 'Quem tem acesso ao portal.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCriado(null)
            setCadastrando(true)
          }}
          className="rounded-md bg-selo px-5 py-2 font-display text-sm font-semibold tracking-wide text-white transition-colors hover:bg-selo-ink"
        >
          Novo usuário
        </button>
      </header>

      {criado && (
        <p role="status" className="rounded-md border border-success/30 bg-success-soft px-3 py-2.5 text-sm text-success">
          Usuário {criado} cadastrado.
        </p>
      )}

      {erro ? (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger-soft p-8 text-sm text-danger">
          <p>Não foi possível carregar os usuários.</p>
          <button type="button" className="mt-3 font-medium underline" onClick={() => setVersao((n) => n + 1)}>
            Tentar novamente
          </button>
        </div>
      ) : !usuarios ? (
        <div className="rounded-lg border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
          Carregando usuários...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-hairline bg-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-hairline text-xs uppercase tracking-wide text-ink-tertiary">
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">E-mail</th>
                <th className="px-4 py-3 font-medium">Telefone</th>
                <th className="px-4 py-3 font-medium">Perfil</th>
                <th className="px-4 py-3 font-medium">Situação</th>
                <th className="px-4 py-3 font-medium">Cadastro</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario.id} className="border-b border-hairline-subtle last:border-0 hover:bg-overlay">
                  <td className="px-4 py-2.5 font-medium">{usuario.fullName}</td>
                  <td className="px-4 py-2.5 text-ink-secondary">{usuario.email}</td>
                  <td className="tabular px-4 py-2.5 font-mono text-ink-secondary">{usuario.phoneNumber || '—'}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex gap-2">
                      {usuario.roles.map((role) => (
                        <RoleBadge key={role} role={role} />
                      ))}
                    </div>
                  </td>
                  <td className={`px-4 py-2.5 text-xs font-medium ${usuario.isActive ? 'text-success' : 'text-ink-muted'}`}>
                    {usuario.isActive ? 'Ativo' : 'Inativo'}
                  </td>
                  <td className="tabular px-4 py-2.5 font-mono text-ink-secondary">{data.format(new Date(usuario.createdAt))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {cadastrando && (
        <NovoUsuarioModal
          onFechar={() => setCadastrando(false)}
          onCriado={(nome) => {
            setCadastrando(false)
            setCriado(nome)
            setVersao((n) => n + 1)
          }}
        />
      )}
    </div>
  )
}
