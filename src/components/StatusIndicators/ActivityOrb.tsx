import { ThinkingOrb, type OrbState } from 'thinking-orbs'
import './ActivityOrb.css'

export type ActivityOrbState = OrbState

interface ActivityOrbProps {
  state?: ActivityOrbState
  className?: string
  /** Provide a label only when adjacent text does not already describe the activity. */
  label?: string
  paused?: boolean
}

/** Jelico's single inline activity mark. The text beside it remains the status authority. */
export function ActivityOrb({ state = 'working', className = '', label, paused = false }: ActivityOrbProps) {
  return (
    <ThinkingOrb
      state={state}
      size={20}
      theme="auto"
      paused={paused}
      className={`activity-orb ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}

export function activityStateForTool(toolName?: string): ActivityOrbState {
  if (!toolName) return 'working'
  if (['web_search', 'web_fetch', 'search_files', 'search_content'].includes(toolName)) return 'searching'
  if (['execute_command', 'artifact_test', 'todo_check'].includes(toolName)) return 'solving'
  if (['create_artifact', 'update_artifact', 'write_file'].includes(toolName)) return 'shaping'
  if (['spawn_agent', 'wait_for_agent'].includes(toolName)) return 'weaving'
  if (toolName === 'ask_user_question') return 'connecting'
  return 'working'
}
