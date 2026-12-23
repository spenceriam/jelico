import type { ReactNode } from 'react'
import { CardShell } from './CardShell'

export type ApprovalState = 'pending' | 'approved' | 'denied' | 'expired'

export interface ApprovalCardProps {
  toolName: string
  /** Main-process `action` string, e.g. "Run: npm run build" or "Write to: src/App.tsx". */
  action: string
  description?: string
  /** Already sent by the main process but never rendered today. */
  preview?: string
  state?: ApprovalState
  onAllowOnce?: () => void
  onAllowSession?: () => void
  onAllowProject?: () => void
  onDeny?: () => void
  icon?: ReactNode
}

const TOOL_TITLES: Record<string, string> = {
  write_file: 'Write file?',
  execute_command: 'Run command?',
  execute_script: 'Run script?',
}

const STATE_BADGES: Record<ApprovalState, { label: string; color: string }> = {
  pending: { label: 'Needs approval', color: 'var(--warning)' },
  approved: { label: '\u2713 Approved', color: 'var(--success)' },
  denied: { label: 'Denied', color: 'var(--error)' },
  expired: { label: 'Expired', color: 'var(--text-muted)' },
}

/** Strip the emoji warning prefix the main process embeds in descriptions. */
function cleanWarning(description?: string): string | null {
  if (!description) return null
  const stripped = description.replace(/^\u26a0\ufe0f?\s*/, '').trim()
  return /destructive|delete|remove|overwrite/i.test(stripped) ? stripped : null
}

/**
 * Inline human-in-the-loop approval, fed by the existing permission:request payload.
 * The modal PermissionDialog stays as the fallback for requests with no conversation.
 */
export function ApprovalCard({
  toolName,
  action,
  description,
  preview,
  state = 'pending',
  onAllowOnce,
  onAllowSession,
  onAllowProject,
  onDeny,
  icon,
}: ApprovalCardProps) {
  const badge = STATE_BADGES[state]
  const warning = cleanWarning(description)

  return (
    <CardShell
      icon={icon ?? <span aria-hidden="true">&#9881;</span>}
      title={TOOL_TITLES[toolName] ?? 'Approve action?'}
      badge={<span style={{ color: badge.color }}>{badge.label}</span>}
      tone={state === 'pending' ? 'warning' : state === 'denied' ? 'error' : state === 'approved' ? 'success' : 'default'}
      actions={
        state === 'pending' ? (
          <>
            <button type="button" className="tc-btn tc-btn-ghost" onClick={onDeny}>Deny</button>
            <button type="button" className="tc-btn" onClick={onAllowSession}>Allow in session</button>
            <button type="button" className="tc-btn" onClick={onAllowProject}>Allow in project</button>
            <button type="button" className="tc-btn tc-btn-accent" onClick={onAllowOnce}>Allow once</button>
          </>
        ) : undefined
      }
    >
      <div className="tc-approval-target tc-mono">{action}</div>
      {warning && <div className="tc-warning">&#9888; {warning}</div>}
      {preview && (
        <pre className="tc-preview">{preview}</pre>
      )}
    </CardShell>
  )
}
