import { BotAvatar } from 'bot-avatars'
import { agentAvatarTypeForId } from '../../lib/agentAvatar'

interface AgentAvatarProps {
  id: string
  name: string
  size?: number
  running?: boolean
  className?: string
  /** Provide a label only when the adjacent content does not identify the agent. */
  label?: string
}

/** Specialist identity only. Jelico's branded assistant and user avatars stay unchanged. */
export function AgentAvatar({ id, name, size = 32, running = false, className = '', label }: AgentAvatarProps) {
  return (
    <BotAvatar
      type={agentAvatarTypeForId(id)}
      state={running ? 'working' : 'default'}
      size={size}
      shading="plastic"
      paused={!running}
      theme="auto"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-agent-name={name}
    />
  )
}
