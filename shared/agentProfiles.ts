// Shared types for user-defined sub-agent profiles and teams.
// Used by the Electron main process (storage + IPC) and the renderer.

export const AGENT_PROFILE_MODES = [
  'auto',
  'explore',
  'execute',
  'plan',
  'review',
  'security-review',
  'pr-review',
] as const

export type AgentProfileMode = (typeof AGENT_PROFILE_MODES)[number]

export const AGENT_TEAM_LEAD_MODES = ['orchestrator', 'council', 'swarm'] as const

export type AgentTeamLeadMode = (typeof AGENT_TEAM_LEAD_MODES)[number]

export const DEFAULT_AGENT_PROFILE_MODE: AgentProfileMode = 'auto'
export const DEFAULT_AGENT_TEAM_LEAD_MODE: AgentTeamLeadMode = 'orchestrator'
export const DEFAULT_COUNCIL_TARGET = 9
export const DEFAULT_COUNCIL_MAX_ROUNDS = 4
export const DEFAULT_COUNCIL_MIN_REVIEWERS = 3

export interface AgentProfile {
  id: string
  name: string
  rolePrompt: string
  mode: AgentProfileMode
  /** Model id for this role. null inherits the lead agent's model. */
  model: string | null
  /** Explicit tool allowlist. null uses the defaults for the selected mode. */
  tools: string[] | null
  enabled: boolean
  createdAt: number
  updatedAt: number
}

export interface AgentProfileInput {
  name: string
  rolePrompt?: string
  mode?: AgentProfileMode
  model?: string | null
  tools?: string[] | null
  enabled?: boolean
}

export type AgentProfileUpdate = Partial<AgentProfileInput>

export interface AgentTeam {
  id: string
  name: string
  leadMode: AgentTeamLeadMode
  councilTarget: number
  councilMaxRounds: number
  councilMinReviewers: number
  createdAt: number
  updatedAt: number
}

export interface AgentTeamInput {
  name: string
  leadMode?: AgentTeamLeadMode
  councilTarget?: number
  councilMaxRounds?: number
  councilMinReviewers?: number
}

export type AgentTeamUpdate = Partial<AgentTeamInput>

export function isAgentProfileMode(value: unknown): value is AgentProfileMode {
  return typeof value === 'string' && (AGENT_PROFILE_MODES as readonly string[]).includes(value)
}

export function isAgentTeamLeadMode(value: unknown): value is AgentTeamLeadMode {
  return typeof value === 'string' && (AGENT_TEAM_LEAD_MODES as readonly string[]).includes(value)
}

export function normalizeAgentProfileMode(
  value: unknown,
  fallback: AgentProfileMode = DEFAULT_AGENT_PROFILE_MODE
): AgentProfileMode {
  return isAgentProfileMode(value) ? value : fallback
}

export function normalizeAgentTeamLeadMode(
  value: unknown,
  fallback: AgentTeamLeadMode = DEFAULT_AGENT_TEAM_LEAD_MODE
): AgentTeamLeadMode {
  return isAgentTeamLeadMode(value) ? value : fallback
}
