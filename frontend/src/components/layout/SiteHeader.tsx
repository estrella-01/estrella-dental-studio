import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import Brand from './Brand'
import { ButtonLink } from '../ui/Button'

const sectionLinks = [
  ['Servicios', 'servicios'], ['Nosotros', 'nosotros'], ['Preguntas frecuentes', 'preguntas'], ['Contacto', 'contacto'],
]

export default function SiteHeader() {
  const { key } = useLocation()
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === key

  return (
    <header className="site-header">
      <div className="container header-row" onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpenAt(null)
          document.getElementById('menu-toggle')?.focus()
        }
      }}>
        <Brand />
        <button id="menu-toggle" className="icon-button menu-toggle" type="button" aria-expanded={open}
          aria-controls="site-navigation" aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpenAt(open ? null : key)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="site-navigation" className={'site-nav' + (open ? ' is-open' : '')} aria-label="Principal">
          {sectionLinks.map(([label, id]) => <Link to={'/#' + id} key={id} onClick={() => setOpenAt(null)}>{label}</Link>)}
          <ButtonLink to="/login" variant="secondary">Iniciar sesión <ArrowUpRight size={16} aria-hidden="true" /></ButtonLink>
        </nav>
      </div>
    </header>
  )
}
