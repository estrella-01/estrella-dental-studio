import { Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'

export default function EmptyState({ title, children, action }:
  { title: string; children: ReactNode; action?: ReactNode }) {
  return <div className="empty-state">
    <Sparkles aria-hidden="true" />
    <h1>{title}</h1>
    <p>{children}</p>
    {action}
  </div>
}
