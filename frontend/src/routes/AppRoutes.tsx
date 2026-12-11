import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import SiteHeader from '../components/layout/SiteHeader'
import SiteFooter from '../components/layout/SiteFooter'
import Spinner from '../components/ui/Spinner'
import FaqPage from '../pages/FaqPage'
import HomePage from '../pages/HomePage'
import NotFoundPage from '../pages/NotFoundPage'
import ForbiddenPage from '../pages/ForbiddenPage'
import RequireSession from './RequireSession'
import { panelHome } from './panel'
import type { RecordModule } from './RecordsRoute'
import type { Role } from '../types/api'

const LoginPage = lazy(() => import('../pages/LoginPage'))
const PrivateLayout = lazy(() => import('../components/layout/PrivateLayout'))
const StatisticsPage = lazy(() => import('../pages/StatisticsPage'))
const DashboardPage = lazy(() => import('../pages/DashboardPage'))
const RecordsRoute = lazy(() => import('./RecordsRoute'))

const roles: Role[] = ['admin', 'invitado']
const modules: RecordModule[] = ['pacientes', 'tratamientos', 'asignaciones']

function PublicLayout() {
  return <><SiteHeader /><Outlet /><SiteFooter /></>
}

export default function AppRoutes() {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      target?.focus({ preventScroll: true })
      target?.scrollIntoView()
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
      if (document.activeElement !== document.body) {
        document.getElementById('contenido')?.focus({ preventScroll: true })
      }
    }
  }, [pathname, hash, key])

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Suspense fallback={<main id="contenido" className="utility-page" tabIndex={-1}><Spinner label="Cargando página" /></main>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/403" element={<ForbiddenPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          {roles.map((role) => (
            <Route key={role} element={<RequireSession role={role} />}>
              <Route path={panelHome(role)} element={<PrivateLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="estadisticas" element={<StatisticsPage />} />
                {modules.map((module) => {
                  const base = panelHome(role) + '/' + module
                  const denied = <Navigate to="/403" replace />
                  return <Route key={module} path={module}>
                    <Route index element={<RecordsRoute module={module} base={base} view="list" />} />
                    <Route path=":id" element={<RecordsRoute module={module} base={base} view="detail" />} />
                    <Route path="nuevo" element={role === 'admin' ? <RecordsRoute module={module} base={base} view="new" /> : denied} />
                    <Route path=":id/editar" element={role === 'admin' ? <RecordsRoute module={module} base={base} view="edit" /> : denied} />
                  </Route>
                })}
              </Route>
            </Route>
          ))}
        </Routes>
      </Suspense>
    </>
  )
}
