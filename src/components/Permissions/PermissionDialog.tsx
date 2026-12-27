import { useEffect, useRef, useState } from 'react'
import { useDialogFocus } from '../../lib/useDialogFocus'
import { Shield, ShieldX, Clock, FolderOpen } from 'lucide-react'
import { usePermissionStore, type PermissionAction } from '../../stores/permissions'
import { useChatStore } from '../../stores/chat'

export function PermissionDialog() {
  const {
    pendingRequest,
    mainProcessRequest,
    grantPermission,
    respondToMainProcess,
    setupMainProcessListener,
  } = usePermissionStore()
  const activeConversationId = useChatStore((state) => state.activeConversationId)

  // Set up listener for main process permission requests
  useEffect(() => {
    const cleanup = setupMainProcessListener()
    return cleanup
  }, [setupMainProcessListener])

  // Requests belonging to the active conversation render inline in the thread;
  // the modal stays as the fallback for everything else.
  const mainHandledInline =
    !!mainProcessRequest?.conversationId && mainProcessRequest.conversationId === activeConversationId
  const effectiveMain = mainHandledInline ? null : mainProcessRequest

  // Handle either type of request
  const activeRequest = effectiveMain || pendingRequest
  const activeRequestId = activeRequest ? ('requestId' in activeRequest ? activeRequest.requestId : activeRequest.id) : undefined
  const dialogRef = useRef<HTMLDivElement>(null)
  const denyButtonRef = useRef<HTMLButtonElement>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    setSubmitting(false)
    setError(null)
  }, [activeRequestId])
  useDialogFocus(Boolean(activeRequest), dialogRef, () => {
    void handleGrant('deny', false)
  }, denyButtonRef, activeRequestId)

  if (!activeRequest) return null

  async function handleGrant(permission: PermissionAction, remember: boolean = false) {
    if (submitting) return
    setSubmitting(true)
    setError(null)
    try {
      if (effectiveMain && activeRequest === effectiveMain) {
        await respondToMainProcess(permission, remember, effectiveMain.requestId)
      } else {
        await grantPermission(permission, remember)
      }
    } catch (grantError) {
      setError(grantError instanceof Error ? grantError.message : 'Permission response failed. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const permissionDetails = (() => {
    const action = activeRequest.action || ''

    if (activeRequest.toolName === 'write_file') {
      const target = action.startsWith('Write to:')
        ? action.replace('Write to:', '').trim()
        : action
      return {
        title: 'write files',
        targetLabel: 'File',
        target: target || 'Unknown file',
      }
    }

    if (activeRequest.toolName === 'execute_command') {
      const target = action.startsWith('Run:')
        ? action.replace('Run:', '').trim()
        : action
      return {
        title: 'run bash commands',
        targetLabel: 'Command',
        target: target || 'Shell command',
      }
    }

    return {
      title: activeRequest.toolName.replace(/_/g, ' '),
      targetLabel: 'Action',
      target: action || 'Unknown action',
    }
  })()

  const warningText = activeRequest.description?.includes('⚠️')
    ? activeRequest.description.replace('⚠️', '').trim()
    : null

  return (
    <div
      data-window-toggle="ignore"
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg-void/80 backdrop-blur-sm"
    >
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="permission-title" tabIndex={-1} className="bg-bg-surface border border-border rounded-xl shadow-xl max-w-lg w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 id="permission-title" className="text-lg font-semibold text-text-primary">
              Permission to {permissionDetails.title}
            </h3>
            <p className="text-sm text-text-muted">
              {permissionDetails.targetLabel}: {permissionDetails.target}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          <div className="bg-bg-deep border border-border rounded-lg px-3 py-2">
            <div className="text-xs text-text-muted mb-1">{permissionDetails.targetLabel}</div>
            <div className="text-sm text-text-primary font-mono break-all">
              {permissionDetails.target}
            </div>
          </div>

          {activeRequest.preview && (
            <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-bg-deep px-3 py-2 font-mono text-xs text-text-secondary">{activeRequest.preview}</pre>
          )}

          {warningText && (
            <div className="mt-3 text-sm text-warning">{warningText}</div>
          )}
        </div>

        {/* Actions - vertical button layout */}
        <div className="px-6 py-4 border-t border-border space-y-2">
          {/* Allow Once */}
          <button
            onClick={() => handleGrant('allow_once', false)} disabled={submitting}
            className="w-full flex items-center gap-3 px-4 py-3 bg-bg-elevated border border-border rounded-lg text-text-primary hover:bg-bg-hover transition-colors"
          >
            <Clock className="w-5 h-5 text-text-muted" />
            <div className="text-left flex-1">
              <div className="font-medium">Allow Once</div>
              <div className="text-xs text-text-muted">Only for this specific request</div>
            </div>
          </button>

          {/* Allow in Current Session */}
          {activeRequest.toolName !== 'execute_script' && (
            <button
              onClick={() => handleGrant('allow_once', true)} disabled={submitting}
              className="w-full flex items-center gap-3 px-4 py-3 bg-bg-elevated border border-border rounded-lg text-text-primary hover:bg-bg-hover transition-colors"
            >
              <Shield className="w-5 h-5 text-accent" />
              <div className="text-left flex-1">
                <div className="font-medium">Allow in Current Session</div>
                <div className="text-xs text-text-muted">Until you close Jelico</div>
              </div>
            </button>
          )}

          {/* Allow in Project */}
          {activeRequest.workspaceId && activeRequest.toolName !== 'execute_script' && (
            <button
              onClick={() => handleGrant('allow_always', true)} disabled={submitting}
              className="w-full flex items-center gap-3 px-4 py-3 bg-accent/10 border border-accent/30 rounded-lg text-accent hover:bg-accent/20 transition-colors"
            >
              <FolderOpen className="w-5 h-5" />
              <div className="text-left flex-1">
                <div className="font-medium">Allow in Project</div>
                <div className="text-xs text-accent/70">Always allow this action for this workspace</div>
              </div>
            </button>
          )}

          {/* Deny */}
          <button
            ref={denyButtonRef}
            onClick={() => handleGrant('deny', false)} disabled={submitting}
            className="w-full flex items-center gap-3 px-4 py-3 bg-bg-deep border border-border rounded-lg text-text-muted hover:text-error hover:border-error/30 transition-colors"
          >
            <ShieldX className="w-5 h-5" />
            <div className="text-left flex-1">
              <div className="font-medium">Deny</div>
              <div className="text-xs">Block this action</div>
            </div>
          </button>
          {error && <div role="alert" className="pt-2 text-xs text-error">{error}</div>}
        </div>
      </div>
    </div>
  )
}
