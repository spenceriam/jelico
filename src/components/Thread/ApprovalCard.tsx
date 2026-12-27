import { useEffect, useState, type ReactNode } from 'react'
import { BorderBeam } from 'border-beam'
import { ShieldAlert, AlertTriangle, ChevronDown } from 'lucide-react'
import { useThemeStore } from '../../stores/theme'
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

const STATE_BADGES: Record<ApprovalState, string> = {
  pending: 'Needs approval',
  approved: 'Approved',
  denied: 'Denied',
  expired: 'Expired',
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
  const [scopeOpen, setScopeOpen] = useState(false)
  const { effectiveMode } = useThemeStore()

  useEffect(() => {
    setScopeOpen(false)
  }, [state, toolName, action])

  return (
    <BorderBeam
      size="pulse-inner"
      colorVariant="mono"
      active={state === 'pending'}
      strength={0.65}
      theme={effectiveMode}
      className="tc-approval-beam"
    >
      <CardShell
        icon={icon ?? <ShieldAlert size={14} strokeWidth={1.7} aria-hidden="true" />}
        title={TOOL_TITLES[toolName] ?? 'Approve action?'}
        badge={<span className="tc-approval-badge">{badge}</span>}
        tone={state === 'pending' ? 'warning' : state === 'denied' ? 'error' : state === 'approved' ? 'success' : 'default'}
        actions={
          state === 'pending' ? (
            <>
              <button type="button" className="tc-btn tc-btn-ghost" onClick={onDeny}>Deny</button>
              <button
                type="button"
                className="tc-btn"
                onClick={() => setScopeOpen((value) => !value)}
                aria-expanded={scopeOpen}
              >
                {scopeOpen ? 'Fewer scopes' : 'More scopes'}
                <ChevronDown size={11} className={scopeOpen ? 'rotate-180' : undefined} aria-hidden="true" />
              </button>
              <button type="button" className="tc-btn tc-btn-accent" onClick={onAllowOnce}>Allow once</button>
              {scopeOpen && (
                <>
                  <button type="button" className="tc-btn" onClick={onAllowSession}>Allow in session</button>
                  <button type="button" className="tc-btn" onClick={onAllowProject}>Allow in project</button>
                </>
              )}
            </>
          ) : undefined
        }
      >
        <div className="tc-approval-target tc-mono">{action}</div>
        {warning && (
          <div className="tc-warning">
            <AlertTriangle size={12} strokeWidth={1.7} aria-hidden="true" />
            <span>{warning}</span>
          </div>
        )}
        {preview && (
          <pre className="tc-preview">{preview}</pre>
        )}
      </CardShell>
    </BorderBeam>
  )
}
