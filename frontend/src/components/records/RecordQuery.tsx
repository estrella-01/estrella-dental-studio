import type { ReactNode } from 'react'
import { useRecordQuery } from '../../hooks/useRecordRequest'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Spinner from '../ui/Spinner'

export default function RecordQuery<T>({ load, children }: {
  load: (token: string, signal: AbortSignal) => Promise<T>
  children: (data: T) => ReactNode
}) {
  const { result, retry } = useRecordQuery(load)
  if (result.status === 'loading') return <Card><p className="loading-row" role="status"><Spinner /> Cargando registros…</p></Card>
  if (result.status === 'error') {
    return <Card className="dashboard-error">
      <Alert tone="error">{result.message}</Alert>
      <Button variant="secondary" onClick={retry}>Reintentar</Button>
    </Card>
  }
  return children(result.data)
}
