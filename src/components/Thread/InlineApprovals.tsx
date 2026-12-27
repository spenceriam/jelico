import { useEffect, useState } from 'react'
import { useChatStore } from '../../stores/chat'
import { usePermissionStore } from '../../stores/permissions'
import { ApprovalCard, type ApprovalState } from './ApprovalCard'

interface ResolvedApproval {
  request: ReturnType<typeof usePermissionStore.getState>['mainProcessRequests'][number]
  state: Exclude<ApprovalState, 'pending' | 'expired'>
}

/** Inline approval with duplicate-response protection and a stable resolved record. */
export function InlineApprovals() {
  const activeConversationId = useChatStore((state) => state.activeConversationId)
  const requests = usePermissionStore((state) => state.mainProcessRequests)
  const respond = usePermissionStore((state) => state.respondToMainProcess)
  const [resolved, setResolved] = useState<ResolvedApproval | null>(null)
  const [submittedRequest, setSubmittedRequest] = useState<ResolvedApproval['request'] | null>(null)
  const [resolvingId, setResolvingId] = useState<string | null>(null)
  const [resolutionError, setResolutionError] = useState<string | null>(null)

  const queueHead = requests[0]
  const request = queueHead?.conversationId && queueHead.conversationId === activeConversationId ? queueHead : undefined

  useEffect(() => {
    setResolved(null)
    setSubmittedRequest(null)
    setResolutionError(null)
    setResolvingId(null)
  }, [activeConversationId])

  useEffect(() => {
    if (request?.requestId && request.requestId !== resolved?.request.requestId) {
      setResolved(null)
      setSubmittedRequest(null)
      setResolutionError(null)
      setResolvingId(null)
    }
  }, [request?.requestId, resolved?.request.requestId])

  const displayedRequest = submittedRequest?.conversationId === activeConversationId
    ? submittedRequest
    : request ?? (resolved?.request.conversationId === activeConversationId ? resolved.request : undefined)
  if (!displayedRequest) {
    return resolutionError ? <div role="alert" className="mb-3 text-xs text-error">{resolutionError}</div> : null
  }

  const displayedResolution = resolved?.request.requestId === displayedRequest.requestId ? resolved : null

  const resolve = async (permission: 'allow_once' | 'allow_always' | 'deny', remember: boolean) => {
    if (resolvingId === displayedRequest.requestId) return
    setSubmittedRequest(displayedRequest)
    setResolvingId(displayedRequest.requestId)
    setResolutionError(null)
    try {
      await respond(permission, remember, displayedRequest.requestId)
      setResolved({ request: displayedRequest, state: permission === 'deny' ? 'denied' : 'approved' })
    } catch (error) {
      setSubmittedRequest(null)
      setResolutionError(error instanceof Error ? error.message : 'Permission response failed. Try again.')
    } finally {
      setResolvingId(null)
    }
  }

  return (
    <>
      <ApprovalCard
        toolName={displayedRequest.toolName}
        action={displayedRequest.action}
        description={displayedRequest.description}
        preview={displayedRequest.preview}
        state={displayedResolution?.state ?? 'pending'}
        disabled={resolvingId === displayedRequest.requestId}
        onAllowOnce={() => void resolve('allow_once', false)}
        onAllowSession={() => void resolve('allow_once', true)}
        canAllowSession={displayedRequest.toolName !== 'execute_script'}
        onAllowProject={() => void resolve('allow_always', true)}
        canAllowProject={Boolean(displayedRequest.workspaceId) && displayedRequest.toolName !== 'execute_script'}
        onDeny={() => void resolve('deny', false)}
      />
      {resolutionError && <div role="alert" className="mb-3 text-xs text-error">{resolutionError}</div>}
    </>
  )
}
