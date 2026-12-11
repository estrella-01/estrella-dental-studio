import { useEffect, useRef, useState } from 'react'
import { ApiError, errorMessage } from '../services/apiError'
import useAuth from './useAuth'

type ReadResult<T> = { status: 'loading' } | { status: 'success'; data: T } | { status: 'error'; message: string }

export function useRecordQuery<T>(load: (token: string, signal: AbortSignal) => Promise<T>) {
  const { session, expireSession } = useAuth()
  const token = session.status === 'authenticated' ? session.token : null
  const [result, setResult] = useState<ReadResult<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    load(token, controller.signal).then((data) => {
      if (!controller.signal.aborted) setResult({ status: 'success', data })
    }).catch((error) => {
      if (controller.signal.aborted) return
      if (error instanceof ApiError && error.status === 401) expireSession(token)
      else setResult({ status: 'error', message: errorMessage(error) })
    })
    return () => controller.abort()
  }, [load, token, attempt, expireSession])

  function retry() {
    setResult({ status: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  return { result, retry }
}

export function useRecordMutation() {
  const { session, expireSession } = useAuth()
  const lock = useRef(false)
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState('')

  async function run<T>(operation: (token: string) => Promise<T>, success: (value: T) => void, conflict?: string) {
    if (lock.current || session.status !== 'authenticated' || session.user.rol !== 'admin') return
    const { token } = session
    lock.current = true
    setPending(true)
    setFailure('')
    try {
      success(await operation(token))
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expireSession(token)
      else setFailure(error instanceof ApiError && error.status === 409 && conflict ? conflict : errorMessage(error))
    } finally {
      lock.current = false
      setPending(false)
    }
  }

  return { run, pending, failure, clearFailure: () => setFailure('') }
}
