import { Bot } from 'lucide-react'
import { ActivityOrb, activityStateForTool } from './ActivityOrb'

interface ThinkingIndicatorProps {
  message?: string
  className?: string
}

/**
 * Thinking indicator with a single orb and stable status text
 */
export function ThinkingIndicator({ message = 'Thinking', className = '' }: ThinkingIndicatorProps) {
  return (
    <div className={`flex gap-4 ${className}`}>
      {/* Avatar - matches assistant message style */}
      <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
        <Bot className="w-4 h-4 text-accent" />
      </div>

      {/* Content area */}
      <div className="flex items-center gap-2 py-2">
        <ActivityOrb state="breathing" />

        {/* Stable status text */}
        <span className="text-sm text-text-muted">
          {message}
        </span>
      </div>
    </div>
  )
}

/**
 * Compact indicator for inline use (e.g., in tool calls)
 */
interface CompactIndicatorProps {
  message?: string
  className?: string
}

export function CompactThinkingIndicator({ message, className = '' }: CompactIndicatorProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <ActivityOrb state="breathing" />
      {message && (
        <span className="text-xs text-text-muted">
          {message}
        </span>
      )}
    </div>
  )
}

/**
 * Tool progress indicator - shows when AI is calling/executing tools
 */
interface ToolProgressIndicatorProps {
  toolName?: string
  status?: 'calling' | 'executing' | 'complete'
  className?: string
}

export function ToolProgressIndicator({
  toolName,
  status = 'calling',
  className = ''
}: ToolProgressIndicatorProps) {
  const statusMessages = {
    calling: 'Calling',
    executing: 'Running',
    complete: 'Done',
  }

  if (status === 'complete') {
    return (
      <span className={`text-xs text-success ${className}`}>
        {statusMessages[status]}
      </span>
    )
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <ActivityOrb state={activityStateForTool(toolName)} />
      <span className="text-xs">
        {statusMessages[status]}{toolName && `: ${toolName}`}
      </span>
    </div>
  )
}
