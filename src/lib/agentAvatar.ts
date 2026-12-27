export const AGENT_AVATAR_TYPES = [
  'clover',
  'flower',
  'star',
  'ghost',
  'mech',
  'circle',
  'hexagon',
  'square',
] as const

export type AgentAvatarType = (typeof AGENT_AVATAR_TYPES)[number]

/** Stable visual identity without storing another profile field. */
export function agentAvatarTypeForId(id: string): AgentAvatarType {
  let hash = 0
  for (let index = 0; index < id.length; index += 1) {
    hash = (Math.imul(hash, 31) + id.charCodeAt(index)) | 0
  }
  return AGENT_AVATAR_TYPES[(hash >>> 0) % AGENT_AVATAR_TYPES.length]
}
