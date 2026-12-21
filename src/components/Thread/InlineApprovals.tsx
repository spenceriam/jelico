import { useChatStore } from '../../stores/chat'
import { usePermissionStore } from '../../stores/permissions'
import { ApprovalCard } from './ApprovalCard'

/**
 * Inline approval for the active conversation.
 * Requests that carry a conversationId render here as a card in the thread;
 * PermissionDialog remains the fallback for anything else (app-start recovery,
 * other conversations, sandbox flows).
 */
export function InlineApprovals() {
  const activeConversationId = useChatStore((state) => state.activeConversationId)
  const requests = usePermissionStore((state) => state.mainProcessRequests)
  const respond = usePermissionStore((state) => state.respondToMainProcess)

  const request = requests.find((r) => r.conversationId && r.conversationId === activeConversationId)
  if (!request) return null

  return (
    <ApprovalCard
      toolName={request.toolName}
      action={request.action}
      description={request.description}
      preview={request.preview}
      onAllowOnce={() => void respond('allow_once', false, request.requestId)}
      onAllowSession={() => void respond('allow_once', true, request.requestId)}
      onAllowProject={() => void respond('allow_always', true, request.requestId)}
      onDeny={() => void respond('deny', false, request.requestId)}
    />
  )
}
