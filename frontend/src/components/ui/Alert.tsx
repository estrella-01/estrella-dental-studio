import { CircleAlert, Info } from 'lucide-react'
import type { ReactNode } from 'react'

export default function Alert({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'error' }) {
  const Icon = tone === 'error' ? CircleAlert : Info
  return <div className={'alert alert--' + tone} role={tone === 'error' ? 'alert' : 'status'}>
    <Icon size={20} aria-hidden="true" /> <div>{children}</div>
  </div>
}
