import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AuthContext, type Session } from './AuthContext'
import type { LoginCredentials } from '../types/api'
import { ApiError, errorMessage } from '../services/apiError'

const STORAGE_KEY = 'estrella.session'
const EXPIRED = 'Tu sesión venció o dejó de ser válida. Vuelve a iniciar sesión.'

function savedToken(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function saveToken(token: string | null) {
  try {
    if (token) window.sessionStorage.setItem(STORAGE_KEY, token)
    else window.sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Memory-only session if the browser blocks storage.
  }
}

function signedExpiry(token: string): number | null {
  try {
    const encoded = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    const { exp } = JSON.parse(atob(encoded))
    return Number.isSafeInteger(exp) ? exp * 1000 : null
  } catch {
    return null
  }
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(() => {
    const token = savedToken()
    return token ? { status: 'checking', token } : { status: 'anonymous' }
  })
  const currentToken = useRef('token' in session ? session.token : null)
  const loginAttempt = useRef(0)
  const checking = session.status === 'checking' ? session.token : null

  const signOut = useCallback(() => {
    loginAttempt.current++
    currentToken.current = null
    saveToken(null)
    setSession({ status: 'anonymous' })
  }, [])

  const expireSession = useCallback((token: string) => {
    if (currentToken.current !== token) return
    currentToken.current = null
    saveToken(null)
    setSession({ status: 'anonymous', message: EXPIRED })
  }, [])

  useEffect(() => {
    if (!checking) return
    const controller = new AbortController()
    import('../services/auth').then(({ getProfile }) => getProfile(checking, controller.signal)).then((user) => {
      if (!controller.signal.aborted && currentToken.current === checking) {
        setSession({ status: 'authenticated', user, token: checking, expiresAt: signedExpiry(checking) })
      }
    }).catch((error) => {
      if (controller.signal.aborted || currentToken.current !== checking) return
      if (error instanceof ApiError && error.status === 401) {
        expireSession(checking)
      } else {
        setSession({ status: 'unavailable', token: checking, message: errorMessage(error) })
      }
    })
    return () => controller.abort()
  }, [checking, expireSession])

  useEffect(() => {
    if (session.status !== 'authenticated' || session.expiresAt === null) return
    const id = window.setTimeout(() => expireSession(session.token), Math.max(0, session.expiresAt - Date.now()))
    return () => window.clearTimeout(id)
  }, [session, expireSession])

  async function signIn(credentials: LoginCredentials) {
    const attempt = ++loginAttempt.current
    const { login } = await import('../services/auth')
    const result = await login(credentials)
    if (loginAttempt.current !== attempt) return
    currentToken.current = result.token
    saveToken(result.token)
    setSession({
      status: 'authenticated', token: result.token, user: result.user,
      expiresAt: signedExpiry(result.token) ?? Date.now() + result.expires_in * 1000,
    })
  }

  function retry() {
    if (session.status === 'unavailable') setSession({ status: 'checking', token: session.token })
  }

  return <AuthContext.Provider value={{ session, signIn, signOut, retry, expireSession }}>{children}</AuthContext.Provider>
}
