import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import PageMeta from '../components/layout/PageMeta'
import SessionStatus from '../components/layout/SessionStatus'
import Alert from '../components/ui/Alert'
import Button, { ButtonLink } from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import useAuth from '../hooks/useAuth'
import { ApiError, errorMessage } from '../services/apiError'
import { loginDestination } from '../routes/panel'

export default function LoginPage() {
  const { session, signIn } = useAuth()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [failure, setFailure] = useState('')
  const [pending, setPending] = useState(false)

  if (session.status === 'authenticated') {
    return <Navigate to={loginDestination(session.user.rol, location.state)} replace />
  }
  if (session.status !== 'anonymous') return <SessionStatus />

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const emailField = form.elements.namedItem('email') as HTMLInputElement
    const passwordField = form.elements.namedItem('password') as HTMLInputElement
    const email = emailField.value.trim()
    const password = passwordField.value
    const errors = {
      email: !email || emailField.validity.typeMismatch || email.length > 254 ? 'Introduce un correo electrónico válido.' : undefined,
      password: !password ? 'Introduce tu contraseña.' : undefined,
    }

    setFailure('')
    setFieldErrors(errors)
    if (errors.email || errors.password) {
      (errors.email ? emailField : passwordField).focus()
      return
    }
    setPending(true)
    try {
      await signIn({ email, password })
    } catch (error) {
      setFailure(error instanceof ApiError && error.status === 401
        ? 'El correo electrónico o la contraseña son incorrectos.'
        : errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <main id="contenido" className="auth-page" tabIndex={-1}>
      <PageMeta title="Iniciar sesión" description="Acceso al panel de Estrella Dental Studio." index={false} />
      <div className="container auth-grid">
        <div className="auth-intro">
          <p className="eyebrow"><span /> ESTRELLA DENTAL STUDIO</p>
          <p className="auth-intro-title">Tu sonrisa merece brillar.</p>
          <img src="/sonrisa.webp" alt="" width="960" height="1200" />
        </div>
        <Card className="auth-card">
          <div>
            <h1>Iniciar sesión</h1>
            <p>Accede al panel de Estrella Dental Studio.</p>
          </div>
          {failure ? <Alert tone="error">{failure}</Alert> : session.message && <Alert>{session.message}</Alert>}
          <form className="auth-form" onSubmit={submit} noValidate aria-label="Iniciar sesión">
            <Input label="Correo electrónico" name="email" type="email" autoComplete="username" required
              placeholder="nombre@ejemplo.com" error={fieldErrors.email} disabled={pending} maxLength={254} />
            <div className="password-field">
              <Input label="Contraseña" name="password" type={showPassword ? 'text' : 'password'}
                autoComplete="current-password" required error={fieldErrors.password} disabled={pending} />
              <button className="icon-button password-toggle" type="button" disabled={pending}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <Button type="submit" loading={pending}>
              {pending ? 'Verificando acceso…' : <>Ingresar <ArrowRight size={17} aria-hidden="true" /></>}
            </Button>
          </form>
          <ButtonLink to="/" variant="quiet"><ArrowLeft size={17} aria-hidden="true" /> Volver al inicio</ButtonLink>
        </Card>
      </div>
    </main>
  )
}
