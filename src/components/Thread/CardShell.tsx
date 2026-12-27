import { useId, useState, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import './thread-cards.css'

export type CardTone = 'default' | 'warning' | 'error' | 'success'

export interface CardShellProps {
  icon?: ReactNode
  title: ReactNode
  badge?: ReactNode
  tone?: CardTone
  collapsible?: boolean
  defaultOpen?: boolean
  actions?: ReactNode
  footer?: ReactNode
  children?: ReactNode
  className?: string
}

/** Shared card anatomy with a keyboard-operable disclosure when collapsible. */
export function CardShell({
  icon,
  title,
  badge,
  tone = 'default',
  collapsible = false,
  defaultOpen = true,
  actions,
  footer,
  children,
  className = '',
}: CardShellProps) {
  const [open, setOpen] = useState(defaultOpen)
  const bodyId = useId()
  const expanded = collapsible ? open : true

  const contents = (
    <>
      {icon && <span className="tc-card-icon">{icon}</span>}
      <span className="tc-card-title">{title}</span>
      {badge && <span className="tc-card-badge">{badge}</span>}
      {collapsible && (
        <span className={`tc-chev ${expanded ? 'tc-chev-open' : ''}`} aria-hidden="true">
          <ChevronRight size={11} strokeWidth={1.6} />
        </span>
      )}
    </>
  )

  return (
    <section className={`tc-card tc-tone-${tone} ${className}`}>
      {collapsible ? (
        <button
          type="button"
          className="tc-card-head tc-clickable"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={expanded}
          aria-controls={bodyId}
        >
          {contents}
        </button>
      ) : (
        <div className="tc-card-head">{contents}</div>
      )}
      <div id={bodyId} aria-hidden={!expanded} className={`tc-card-body ${expanded ? 'tc-card-body-open' : ''}`}>
        <div className="tc-card-body-inner">{children}</div>
      </div>
      {actions && <div className="tc-card-actions">{actions}</div>}
      {footer && <div className="tc-card-footer">{footer}</div>}
    </section>
  )
}
