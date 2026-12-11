import { requestData } from './api'
import type { DashboardStats } from '../types/api'

export function getDashboard(token: string, signal: AbortSignal) {
  return requestData<DashboardStats>({ method: 'GET', url: '/dashboard', signal }, token)
}
