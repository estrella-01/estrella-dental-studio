import { createContext } from 'react'
import type { LoginCredentials, User } from '../types/api'

export type Session =
  | { status: 'anonymous'; message?: string }
  | { status: 'checking'; token: string }
  | { status: 'unavailable'; token: string; message: string }
  | { status: 'authenticated'; token: string; user: User; expiresAt: number | null }

interface AuthContextValue {
  session: Session
  signIn: (credentials: LoginCredentials) => Promise<void>
  signOut: () => void
  retry: () => void
  expireSession: (token: string) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
