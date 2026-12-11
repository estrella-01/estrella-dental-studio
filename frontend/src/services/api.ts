import { ApiError } from './apiError'
import axios, { type AxiosRequestConfig } from 'axios'

interface ApiResponse<T> { data: T }

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  timeout: 10000,
  headers: { Accept: 'application/json' },
})

const errors: Record<number, string> = {
  400: 'Revisa los datos enviados e inténtalo de nuevo.',
  401: 'La API no pudo validar las credenciales de acceso.',
  403: 'Tu cuenta no tiene acceso a este recurso.',
  404: 'No encontramos el recurso solicitado.',
  409: 'La solicitud entra en conflicto con los datos existentes.',
  415: 'La API requiere un cuerpo JSON.',
  429: 'Demasiados intentos. Espera antes de volver a iniciar sesión.',
}

export async function requestData<T>(config: AxiosRequestConfig, token?: string): Promise<T> {
  try {
    const response = await client.request<ApiResponse<T>>({
      ...config,
      headers: token ? { Authorization: 'Bearer ' + token } : undefined,
    })
    if (!response.data || typeof response.data !== 'object' || !('data' in response.data)) {
      throw new ApiError('La API devolvió una respuesta inesperada.')
    }
    return response.data.data
  } catch (error) {
    if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error
    const status = error.response?.status
    if (status === undefined) {
      throw new ApiError('No pudimos conectar con la API. Comprueba la conexión e inténtalo de nuevo.')
    }
    throw new ApiError(errors[status] ?? 'La API no pudo completar la solicitud. Inténtalo de nuevo.', status)
  }
}

