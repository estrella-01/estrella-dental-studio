import { Suspense, useState } from 'react'
import Spinner from '../ui/Spinner'
import { ChevronsLeft, ChevronsRight, LogOut, Menu, X } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import Brand from './Brand'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import useAuth from '../../hooks/useAuth'
import { panelHome, panelLinks } from '../../routes/panel'

export default function PrivateLayout() {
  const { session, signOut } = useAuth()
  const { key } = useLocation()
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const mobileOpen = key === openedAt

  if (session.status !== 'authenticated') return null

  const { user } = session
  const home = panelHome(user.rol)
  const guest = user.rol === 'invitado'

  return (
    <div className={'workspace' + (collapsed ? ' workspace--collapsed' : '')} onKeyDown={(event) => {
      if (mobileOpen && event.key === 'Escape') {
        setOpenedAt(null)
        document.getElementById('workspace-menu-toggle')?.focus()
      }
    }}>
      <header className="workspace-header">
        <div className="workspace-heading">
          <button id="workspace-menu-toggle" type="button" className="icon-button workspace-menu-toggle"
            aria-label={mobileOpen ? 'Cerrar menú del panel' : 'Abrir menú del panel'}
            aria-expanded={mobileOpen} aria-controls="workspace-navigation"
            onClick={() => setOpenedAt(mobileOpen ? null : key)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="workspace-mobile-brand"><Brand /></div>
        </div>
        <div className="workspace-account">
          <div className="workspace-account__name"><strong>{user.nombre}</strong><span>{guest ? 'Invitado' : 'Administrador'}</span></div>
          <Button variant="secondary" aria-label="Cerrar sesión" onClick={signOut}>
            <LogOut size={17} aria-hidden="true" /> <span>Cerrar sesión</span>
          </Button>
        </div>
      </header>
      <aside className={'workspace-sidebar' + (mobileOpen ? ' is-open' : '')} id="workspace-navigation">
        <div className="workspace-sidebar__brand"><Brand /></div>
        <nav className="workspace-links" aria-label="Panel">
          {panelLinks.map(({ icon: Icon, path, title }) => (
            <NavLink key={path} end={!path} to={home + (path ? '/' + path : '')} aria-label={title}
              title={collapsed ? title : undefined} onClick={() => setOpenedAt(null)}>
              <Icon size={20} aria-hidden="true" /><span>{title}</span>
            </NavLink>
          ))}
        </nav>
        <button type="button" className="icon-button workspace-collapse" aria-controls="workspace-navigation"
          aria-label={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
          aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <ChevronsRight size={19} /> : <ChevronsLeft size={19} />}
        </button>
      </aside>
      <main id="contenido" className="workspace-main" tabIndex={-1}>
        {guest && <div className="view-only"><Badge tone="pink">Modo solo lectura</Badge></div>}
        <Suspense fallback={<Spinner label="Cargando módulo" />}><Outlet /></Suspense>
      </main>
    </div>
  )
}
