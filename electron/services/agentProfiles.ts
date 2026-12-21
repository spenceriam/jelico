import { agentProfileDb, agentTeamDb } from './database.js'
import {
  DEFAULT_AGENT_PROFILE_MODE,
  DEFAULT_AGENT_TEAM_LEAD_MODE,
  DEFAULT_COUNCIL_MAX_ROUNDS,
  DEFAULT_COUNCIL_MIN_REVIEWERS,
  DEFAULT_COUNCIL_TARGET,
  normalizeAgentProfileMode,
  normalizeAgentTeamLeadMode,
  type AgentProfile,
  type AgentProfileInput,
  type AgentProfileUpdate,
  type AgentTeam,
  type AgentTeamInput,
  type AgentTeamUpdate,
} from '../../shared/agentProfiles'

type AgentProfileRow = ReturnType<typeof agentProfileDb.list>[number]
type AgentTeamRow = ReturnType<typeof agentTeamDb.list>[number]

function parseTools(raw: string | null): string[] | null {
  if (!raw) return null

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null

    const tools = parsed.filter(
      (tool): tool is string => typeof tool === 'string' && tool.trim().length > 0
    )
    return tools.length > 0 ? tools : null
  } catch {
    // Corrupt or legacy value: fall back to the mode defaults.
    return null
  }
}

function serializeTools(tools: string[] | null | undefined): string | null {
  if (!Array.isArray(tools)) return null

  const normalized = tools
    .map((tool) => tool.trim())
    .filter((tool, index, all) => tool.length > 0 && all.indexOf(tool) === index)
  return normalized.length > 0 ? JSON.stringify(normalized) : null
}

function toAgentProfile(row: AgentProfileRow): AgentProfile {
  return {
    id: row.id,
    name: row.name,
    rolePrompt: typeof row.role_prompt === 'string' ? row.role_prompt : '',
    mode: normalizeAgentProfileMode(row.mode, DEFAULT_AGENT_PROFILE_MODE),
    model: row.model || null,
    tools: parseTools(row.tools),
    enabled: row.enabled === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function toAgentTeam(row: AgentTeamRow): AgentTeam {
  return {
    id: row.id,
    name: row.name,
    leadMode: normalizeAgentTeamLeadMode(row.lead_mode, DEFAULT_AGENT_TEAM_LEAD_MODE),
    councilTarget: Number.isFinite(row.council_target) ? row.council_target : DEFAULT_COUNCIL_TARGET,
    councilMaxRounds: Number.isFinite(row.council_max_rounds) ? row.council_max_rounds : DEFAULT_COUNCIL_MAX_ROUNDS,
    councilMinReviewers: Number.isFinite(row.council_min_reviewers) ? row.council_min_reviewers : DEFAULT_COUNCIL_MIN_REVIEWERS,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function requireName(name: string, entity: string): string {
  const trimmed = name.trim()
  if (!trimmed) {
    throw new Error(`${entity} name is required`)
  }
  return trimmed
}

function normalizeCouncilTarget(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return DEFAULT_COUNCIL_TARGET
  return Math.min(10, Math.max(0, value))
}

function normalizePositiveInt(value: number | undefined, fallback: number): number {
  if (value === undefined || !Number.isFinite(value)) return fallback
  const rounded = Math.round(value)
  return rounded >= 1 ? rounded : fallback
}

export function listAgentProfiles(): AgentProfile[] {
  return agentProfileDb.list().map(toAgentProfile)
}

export function getAgentProfile(id: string): AgentProfile | null {
  const row = agentProfileDb.get(id)
  return row ? toAgentProfile(row) : null
}

export function createAgentProfile(input: AgentProfileInput): AgentProfile {
  const row = agentProfileDb.create({
    name: requireName(input.name, 'Agent profile'),
    role_prompt: input.rolePrompt?.trim() ?? '',
    mode: normalizeAgentProfileMode(input.mode),
    model: input.model?.trim() || null,
    tools: serializeTools(input.tools),
    enabled: input.enabled === false ? 0 : 1,
  })

  return toAgentProfile(row)
}

export function updateAgentProfile(id: string, updates: AgentProfileUpdate): AgentProfile | null {
  const rowUpdates: Parameters<typeof agentProfileDb.update>[1] = {}

  if (updates.name !== undefined) {
    rowUpdates.name = requireName(updates.name, 'Agent profile')
  }
  if (updates.rolePrompt !== undefined) {
    rowUpdates.role_prompt = updates.rolePrompt.trim()
  }
  if (updates.mode !== undefined) {
    rowUpdates.mode = normalizeAgentProfileMode(updates.mode)
  }
  if (updates.model !== undefined) {
    rowUpdates.model = updates.model?.trim() || null
  }
  if (updates.tools !== undefined) {
    rowUpdates.tools = serializeTools(updates.tools)
  }
  if (updates.enabled !== undefined) {
    rowUpdates.enabled = updates.enabled ? 1 : 0
  }

  const row = agentProfileDb.update(id, rowUpdates)
  return row ? toAgentProfile(row) : null
}

export function deleteAgentProfile(id: string): boolean {
  return agentProfileDb.delete(id)
}

export function listAgentTeams(): AgentTeam[] {
  return agentTeamDb.list().map(toAgentTeam)
}

export function getAgentTeam(id: string): AgentTeam | null {
  const row = agentTeamDb.get(id)
  return row ? toAgentTeam(row) : null
}

export function createAgentTeam(input: AgentTeamInput): AgentTeam {
  const row = agentTeamDb.create({
    name: requireName(input.name, 'Agent team'),
    lead_mode: normalizeAgentTeamLeadMode(input.leadMode),
    council_target: normalizeCouncilTarget(input.councilTarget),
    council_max_rounds: normalizePositiveInt(input.councilMaxRounds, DEFAULT_COUNCIL_MAX_ROUNDS),
    council_min_reviewers: normalizePositiveInt(input.councilMinReviewers, DEFAULT_COUNCIL_MIN_REVIEWERS),
  })

  return toAgentTeam(row)
}

export function updateAgentTeam(id: string, updates: AgentTeamUpdate): AgentTeam | null {
  const rowUpdates: Parameters<typeof agentTeamDb.update>[1] = {}

  if (updates.name !== undefined) {
    rowUpdates.name = requireName(updates.name, 'Agent team')
  }
  if (updates.leadMode !== undefined) {
    rowUpdates.lead_mode = normalizeAgentTeamLeadMode(updates.leadMode)
  }
  if (updates.councilTarget !== undefined) {
    rowUpdates.council_target = normalizeCouncilTarget(updates.councilTarget)
  }
  if (updates.councilMaxRounds !== undefined) {
    rowUpdates.council_max_rounds = normalizePositiveInt(updates.councilMaxRounds, DEFAULT_COUNCIL_MAX_ROUNDS)
  }
  if (updates.councilMinReviewers !== undefined) {
    rowUpdates.council_min_reviewers = normalizePositiveInt(
      updates.councilMinReviewers,
      DEFAULT_COUNCIL_MIN_REVIEWERS
    )
  }

  const row = agentTeamDb.update(id, rowUpdates)
  return row ? toAgentTeam(row) : null
}

export function deleteAgentTeam(id: string): boolean {
  return agentTeamDb.delete(id)
}
