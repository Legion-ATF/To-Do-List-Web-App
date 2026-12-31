import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react'
import type { HTMLAttributes } from 'react'

const tones = {
  success: CircleCheck,
  danger: CircleAlert,
  warning: TriangleAlert,
}

interface NoticeProps extends HTMLAttributes<HTMLDivElement> {
  tone: keyof typeof tones
}

/** Inline feedback. The caller sets `role` so each message is announced correctly. */
export function Notice({ tone, className = '', children, ...props }: NoticeProps) {
  const Icon = tones[tone]

  return (
    <div className={`notice notice--${tone} ${className}`} {...props}>
      <Icon aria-hidden="true" size={16} />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
