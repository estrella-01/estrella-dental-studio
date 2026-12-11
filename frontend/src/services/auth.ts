import { requestData } from './api'
import type { LoginCredentials, LoginResult, User } from '../types/api'

export function login(credentials: LoginCredentials) {
  return requestData<LoginResult>({ method: 'POST', url: '/auth/login', data: credentials })
}

export function getProfile(token: string, signal: AbortSignal) {
  return requestData<User>({ method: 'GET', url: '/auth/me', signal }, token)
}
