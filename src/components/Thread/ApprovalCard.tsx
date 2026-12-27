import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ShieldAlert, AlertTriangle, ChevronDown } from 'lucide-react'
import { CardShell } from './CardShell'

export type ApprovalState = 'pending' | 'approved' | 'denied' | 'expired'

export interface ApprovalCardProps {
  toolName: string
  /** Main-process `action` string, e.g. "Run: npm run build" or "Write to: src/App.tsx". */
  action: string
  description?: string
  /** Optional detail sent by the main process and shown inside the command well. */
  preview?: string
  state?: ApprovalState
  onAllowOnce?: () => void
  onAllowSession?: () => void
  canAllowSession?: boolean
  onAllowProject?: () => void
  canAllowProject?: boolean
  onDeny?: () => void
  disabled?: boolean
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

/** Compact inline approval. The modal PermissionDialog remains the fallback. */
export function ApprovalCard({
  toolName,
  action,
  description,
  preview,
  state = 'pending',
  onAllowOnce,
  onAllowSession,
  canAllowSession = true,
  onAllowProject,
  canAllowProject = true,
  onDeny,
  disabled = false,
  icon,
}: ApprovalCardProps) {
  const badge = STATE_BADGES[state]
  const warning = cleanWarning(description)
  const showScopeControl = canAllowSession || canAllowProject
  const [scopeOpen, setScopeOpen] = useState(false)
  const statusRef = useRef<HTMLSpanElement>(null)
  const previousState = useRef(state)

  useEffect(() => {
    setScopeOpen(false)
  }, [state, toolName, action])

  useEffect(() => {
    if (previousState.current === 'pending' && state !== 'pending') {
      statusRef.current?.focus()
    }
    previousState.current = state
  }, [state])

  return (
    <div className="tc-approval-frame">
      <CardShell
        icon={icon ?? <ShieldAlert size={14} strokeWidth={1.7} aria-hidden="true" />}
        title={TOOL_TITLES[toolName] ?? 'Approve action?'}
        badge={
          <span ref={statusRef} className="tc-approval-badge" role="status" aria-live="polite" tabIndex={-1}>
            {badge}
          </span>
        }
        tone={state === 'denied' ? 'error' : state === 'approved' ? 'success' : 'default'}
        actions={
          state === 'pending' ? (
            <>
              <button type="button" className="tc-btn tc-btn-ghost" onClick={onDeny} disabled={disabled}>Deny</button>
              {showScopeControl && (
                <button
                  type="button"
                  className="tc-btn"
                  onClick={() => setScopeOpen((value) => !value)}
                  aria-expanded={scopeOpen}
                  disabled={disabled}
                >
                  {scopeOpen ? 'Fewer scopes' : 'More scopes'}
                  <ChevronDown size={11} className={scopeOpen ? 'rotate-180' : undefined} aria-hidden="true" />
                </button>
              )}
              {scopeOpen && (
                <>
                  {canAllowSession && <button type="button" className="tc-btn" onClick={onAllowSession} disabled={disabled}>Allow in session</button>}
                  {canAllowProject && <button type="button" className="tc-btn" onClick={onAllowProject} disabled={disabled}>Allow in project</button>}
                </>
              )}
              <button type="button" className="tc-btn tc-btn-accent" onClick={onAllowOnce} disabled={disabled}>Allow once</button>
            </>
          ) : undefined
        }
      >
        <div className="tc-approval-target">
          <div className="tc-mono">{action}</div>
          {preview && <pre className="tc-preview-inline">{preview}</pre>}
        </div>
        {warning && (
          <div className="tc-warning">
            <AlertTriangle size={12} strokeWidth={1.7} aria-hidden="true" />
            <span>{warning}</span>
          </div>
        )}
      </CardShell>
    </div>
  )
}
