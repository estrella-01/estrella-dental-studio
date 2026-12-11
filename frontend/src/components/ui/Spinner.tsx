import { LoaderCircle } from 'lucide-react'

export default function Spinner({ label }: { label?: string }) {
  return <span className="spinner" role={label ? 'status' : undefined} aria-hidden={label ? undefined : true}>
    <LoaderCircle size={20} aria-hidden="true" />
    {label && <span className="sr-only">{label}</span>}
  </span>
}
