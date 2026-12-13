import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { useAuth } from '../lib/auth'
import { SessaoExpiradaError } from '../lib/erros'
import { cadastrarUsuario } from '../lib/usuarios'

const rotulo = 'text-xs font-medium uppercase tracking-wide text-ink-tertiary'
const entrada =
  'w-full rounded-md border border-hairline bg-control px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted outline-none transition-colors focus:border-selo'

const PERFIS = [
  { valor: 'Basic', nome: 'Basic', descricao: 'Acesso ao portal, sem telas administrativas.' },
  { valor: 'Admin', nome: 'Admin', descricao: 'Acesso total, inclusive cadastro de usuários.' },
]

// As mesmas regras que a API aplica à senha.
const REGRAS_SENHA = [
  { texto: '8 caracteres ou mais', ok: (s: string) => s.length >= 8 },
  { texto: 'letra maiúscula', ok: (s: string) => /[A-Z]/.test(s) },
  { texto: 'letra minúscula', ok: (s: string) => /[a-z]/.test(s) },
  { texto: 'número', ok: (s: string) => /[0-9]/.test(s) },
  { texto: 'símbolo', ok: (s: string) => /[^A-Za-z0-9]/.test(s) },
]

function Campo({ nome, ...props }: { nome: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block space-y-1.5">
      <span className={rotulo}>{nome}</span>
      <input {...props} className={entrada} />
    </label>
  )
}

export function NovoUsuarioModal({ onFechar, onCriado }: { onFechar: () => void; onCriado: (nome: string) => void }) {
  const { session, signOut } = useAuth()
  const dialog = useRef<HTMLDialogElement>(null)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [role, setRole] = useState('Basic')
  const [password, setPassword] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [erros, setErros] = useState<string[]>([])

  const senhaValida = REGRAS_SENHA.every((regra) => regra.ok(password))

  useEffect(() => {
    const elemento = dialog.current
    if (elemento && !elemento.open) elemento.showModal()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session || !senhaValida) return
    setSalvando(true)
    setErros([])

    try {
      const falhas = await cadastrarUsuario(session.token, {
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim() || null,
        password,
        role,
      })

      if (falhas.length) setErros(falhas)
      else onCriado(fullName.trim())
    } catch (error) {
      if (error instanceof SessaoExpiradaError) signOut()
      else setErros(['Não foi possível cadastrar o usuário. Tente novamente.'])
    } finally {
      setSalvando(false)
    }
  }

  // Sem fechar ao clicar fora: um clique acidental descartaria o que foi digitado.
  return (
    <dialog
      ref={dialog}
      aria-labelledby="novo-usuario-titulo"
      onClose={onFechar}
      className="m-auto max-h-[90vh] w-[min(32rem,calc(100vw-2rem))] overflow-y-auto rounded-lg border border-hairline-strong bg-surface p-0 text-ink backdrop:bg-black/60"
    >
      <form onSubmit={handleSubmit} className="space-y-5 p-6">
        <header className="border-b border-hairline pb-4">
          <h2 id="novo-usuario-titulo" className="font-display text-xl font-semibold">
            Novo usuário
          </h2>
        </header>

        <Campo nome="Nome completo" value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={200} autoComplete="off" />
        <Campo nome="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={256} autoComplete="off" />
        <Campo nome="Telefone (opcional)" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} maxLength={20} autoComplete="off" />

        <fieldset className="space-y-2">
          <legend className={`${rotulo} mb-2`}>Perfil de acesso</legend>
          {PERFIS.map((perfil) => (
            <label
              key={perfil.valor}
              className="flex cursor-pointer items-start gap-3 rounded-md border border-hairline px-3 py-2.5 transition-colors has-[:checked]:border-selo has-[:checked]:bg-selo-soft"
            >
              <input type="radio" name="role" value={perfil.valor} checked={role === perfil.valor} onChange={() => setRole(perfil.valor)} className="mt-1 accent-[var(--color-selo)]" />
              <span>
                <span className="block text-sm font-medium">{perfil.nome}</span>
                <span className="block text-xs text-ink-tertiary">{perfil.descricao}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="space-y-1.5">
          <Campo nome="Senha" type={mostrarSenha ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
          <button type="button" onClick={() => setMostrarSenha((v) => !v)} className="text-xs font-medium text-ink-secondary underline underline-offset-4 hover:text-ink">
            {mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
          </button>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {REGRAS_SENHA.map((regra) => (
              <li key={regra.texto} className={regra.ok(password) ? 'text-success' : 'text-ink-tertiary'}>
                {regra.ok(password) ? '✓' : '·'} {regra.texto}
              </li>
            ))}
          </ul>
        </div>

        {erros.length > 0 && (
          <div role="alert" className="rounded-md border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger">
            {erros.map((erro) => (
              <p key={erro}>{erro}</p>
            ))}
          </div>
        )}

        <footer className="flex justify-end gap-3 border-t border-hairline pt-4">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="rounded-md border border-hairline px-4 py-2 text-sm text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando || !senhaValida}
            className="rounded-md bg-selo px-5 py-2 font-display text-sm font-semibold tracking-wide text-white transition-colors hover:bg-selo-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {salvando ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
