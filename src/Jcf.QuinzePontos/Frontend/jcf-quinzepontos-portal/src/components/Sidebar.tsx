import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { Icone, type NomeIcone } from './Icone'

interface NavLinkItem {
  label: string
  path: string
  icone: NomeIcone
  adminOnly?: boolean
}

interface NavGroupItem {
  label: string
  icone: NomeIcone
  adminOnly?: boolean
  items: NavLinkItem[]
}

const NAV_LINKS: NavLinkItem[] = [{ label: 'Home', path: '/', icone: 'inicio' }]

const NAV_GROUPS: NavGroupItem[] = [
  {
    label: 'Concurso',
    icone: 'concurso',
    items: [{ label: 'Resultados', path: '/concurso/resultados', icone: 'resultados' }],
  },
  {
    label: 'Simulador',
    icone: 'simulador',
    items: [
      { label: 'Backtest de Apostas', path: '/simulador/backtest', icone: 'backtest' },
      { label: 'Martingale', path: '/simulador/martingale', icone: 'martingale' },
      { label: 'Estatísticas', path: '/simulador/estatisticas', icone: 'comparativo' },
    ],
  },
  {
    label: 'Configurações',
    icone: 'configuracoes',
    items: [{ label: 'Usuários', path: '/configuracoes/usuarios', adminOnly: true, icone: 'usuarios' }],
  },
  {
    label: 'Sistemas',
    icone: 'sistemas',
    adminOnly: true,
    items: [
      { label: 'Coleta de Resultado', path: '/sistemas/coleta-resultado', icone: 'coleta' },
      { label: 'Coleta de Estatísticas', path: '/sistemas/coleta-estatisticas', icone: 'estatisticas' },
    ],
  },
]

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform ${open ? 'rotate-90' : ''}`}
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}

function linkClasses({ isActive }: { isActive: boolean }) {
  return `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
    isActive ? 'bg-overlay font-medium text-selo' : 'text-ink-secondary hover:bg-overlay hover:text-ink'
  }`
}

export function Sidebar() {
  const { session } = useAuth()
  const isAdmin = session?.roles.includes('Admin') ?? false

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(NAV_GROUPS.map((group) => [group.label, true])),
  )

  function toggleGroup(label: string) {
    setOpenGroups((current) => ({ ...current, [label]: !current[label] }))
  }

  return (
    <nav className="min-h-[calc(100vh-73px)] w-60 shrink-0 border-r border-hairline bg-surface p-4">
      <ul className="space-y-1">
        {NAV_LINKS.map((link) => (
          <li key={link.path}>
            <NavLink to={link.path} end className={linkClasses}>
              <Icone nome={link.icone} />
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>

      {NAV_GROUPS.filter((group) => !group.adminOnly || isAdmin).map((group) => {
        const items = group.items.filter((item) => !item.adminOnly || isAdmin)
        if (items.length === 0) return null

        const isOpen = openGroups[group.label]

        return (
          <div key={group.label} className="mt-4">
            <button
              type="button"
              onClick={() => toggleGroup(group.label)}
              className="flex w-full items-center justify-between rounded-md px-3 py-2 text-xs font-medium uppercase tracking-wide text-ink-tertiary transition-colors hover:text-ink-secondary"
            >
              <span className="flex items-center gap-2.5">
                <Icone nome={group.icone} />
                {group.label}
              </span>
              <ChevronIcon open={isOpen} />
            </button>

            {isOpen && (
              <ul className="mt-1 space-y-1">
                {items.map((item) => (
                  <li key={item.path}>
                    <NavLink to={item.path} className={linkClasses}>
                      {/* O recuo marca o submenu. */}
                      <span className="ml-3 flex items-center gap-2.5">
                        <Icone nome={item.icone} />
                        {item.label}
                      </span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      })}
    </nav>
  )
}
