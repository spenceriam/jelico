import { useState, type ReactNode } from 'react'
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

/**
 * Base shell for every in-thread card.
 * One anatomy for approvals, plans, diffs, context and artifacts:
 * header (icon + title + badge), animated body, optional actions and footer.
 */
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
  const expanded = collapsible ? open : true

  return (
    <section className={`tc-card tc-tone-${tone} ${className}`}>
      <header
        className={`tc-card-head ${collapsible ? 'tc-clickable' : ''}`}
        onClick={collapsible ? () => setOpen((v) => !v) : undefined}
      >
        {icon && <span className="tc-card-icon">{icon}</span>}
        <span className="tc-card-title">{title}</span>
        {badge && <span className="tc-card-badge">{badge}</span>}
        {collapsible && (
          <span className={`tc-chev ${expanded ? 'tc-chev-open' : ''}`} aria-hidden="true">
            &#9656;
          </span>
        )}
      </header>
      <div className={`tc-card-body ${expanded ? 'tc-card-body-open' : ''}`}>
        <div className="tc-card-body-inner">{children}</div>
      </div>
      {actions && <div className="tc-card-actions">{actions}</div>}
      {footer && <div className="tc-card-footer">{footer}</div>}
    </section>
  )
}
