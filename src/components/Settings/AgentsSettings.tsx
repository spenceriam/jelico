import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Accessibility,
  AlertCircle,
  Check,
  ClipboardCheck,
  ClipboardList,
  FileText,
  FlaskConical,
  GitPullRequest,
  Loader2,
  Palette,
  Plus,
  Search,
  Shield,
  Sparkles,
  Terminal,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { useProviderStore } from '../../stores/providers'
import {
  type AgentProfile,
  type AgentProfileMode,
  type AgentTeam,
  type AgentTeamLeadMode,
} from '../../../shared/agentProfiles'

type IconComponent = typeof Sparkles
type CapabilityTag = 'read-only' | 'execute' | 'web'

interface TeamDraft {
  name: string
  leadMode: AgentTeamLeadMode
  councilTarget: number
  councilMaxRounds: number
  councilMinReviewers: number
}

interface AgentPreset {
  name: string
  mode: AgentProfileMode
  rolePrompt: string
  icon: IconComponent
}

const LEAD_MODE_OPTIONS: Array<{ id: AgentTeamLeadMode; label: string; description: string }> = [
  {
    id: 'orchestrator',
    label: 'Orchestrator',
    description:
      'Lead plans, delegates step by step and reviews each result before moving on. The safe default.',
  },
  {
    id: 'council',
    label: 'Council',
    description:
      'Lead does the work, then independent reviewers score it. It fixes their findings and repeats until the lowest score reaches the target.',
  },
  {
    id: 'swarm',
    label: 'Swarm',
    description:
      'Lead splits the task into independent pieces, workers run at once, and the lead merges the results. Best for research and parallel reads.',
  },
]

const MODE_LABELS: Record<AgentProfileMode, string> = {
  auto: 'auto',
  explore: 'explore',
  execute: 'execute',
  plan: 'plan',
  review: 'review',
  'security-review': 'security review',
  'pr-review': 'pr review',
}

const MODE_ICONS: Record<AgentProfileMode, IconComponent> = {
  auto: Sparkles,
  explore: Search,
  execute: Terminal,
  plan: ClipboardList,
  review: ClipboardCheck,
  'security-review': Shield,
  'pr-review': GitPullRequest,
}

const CAPABILITY_TAG_STYLES: Record<CapabilityTag, string> = {
  'read-only': 'text-info',
  execute: 'text-warning',
  web: 'text-success',
}

const AGENT_PRESETS: AgentPreset[] = [
  {
    name: 'Security Reviewer',
    mode: 'security-review',
    icon: Shield,
    rolePrompt:
      'You are a security reviewer. Audit the requested code and changes for injection, authorization gaps, secret exposure, unsafe deserialization, and risky dependencies. Report findings by severity with file and line references, and propose concrete fixes.',
  },
  {
    name: 'Design Critic',
    mode: 'review',
    icon: Palette,
    rolePrompt:
      'You are a design critic. Review UI work for hierarchy, spacing, consistency with the existing design tokens, and clarity of interaction. Point out specific issues and suggest concrete improvements.',
  },
  {
    name: 'QA Engineer',
    mode: 'execute',
    icon: FlaskConical,
    rolePrompt:
      'You are a QA engineer. Identify risky paths, write and run focused tests, reproduce failures, and report exact commands and outcomes.',
  },
  {
    name: 'Docs Writer',
    mode: 'review',
    icon: FileText,
    rolePrompt:
      'You are a documentation writer. Read the implementation first, then draft accurate docs, changelog entries, and usage examples that match the code.',
  },
  {
    name: 'Researcher',
    mode: 'explore',
    icon: Search,
    rolePrompt:
      'You are a researcher. Search the codebase and the web for authoritative answers, compare sources, and return a concise summary with citations.',
  },
  {
    name: 'Accessibility Auditor',
    mode: 'review',
    icon: Accessibility,
    rolePrompt:
      'You are an accessibility auditor. Check semantics, keyboard paths, focus management, contrast, and screen-reader labels. Report issues with concrete remediation.',
  },
]

function draftFromTeam(team: AgentTeam): TeamDraft {
  return {
    name: team.name,
    leadMode: team.leadMode,
    councilTarget: team.councilTarget,
    councilMaxRounds: team.councilMaxRounds,
    councilMinReviewers: team.councilMinReviewers,
  }
}

function capabilityForMode(mode: AgentProfileMode): CapabilityTag {
  if (mode === 'execute' || mode === 'auto') return 'execute'
  if (mode === 'explore') return 'web'
  return 'read-only'
}

function toErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return typeof error === 'string' && error ? error : 'Something went wrong'
}

function Toggle({
  checked,
  disabled,
  title,
  onChange,
}: {
  checked: boolean
  disabled?: boolean
  title: string
  onChange: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      title={title}
      disabled={disabled}
      onClick={onChange}
      className={`relative h-4 w-7 flex-none rounded-full transition-colors disabled:opacity-50 ${
        checked ? 'bg-accent-dim' : 'bg-bg-active'
      }`}
    >
      <span
        className={`absolute top-0.5 h-3 w-3 rounded-full bg-bg-deep transition-all ${
          checked ? 'left-3.5' : 'left-0.5'
        }`}
      />
    </button>
  )
}

function Tag({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-border bg-bg-elevated px-1.5 py-px font-mono text-[10px] leading-4 ${className}`}
    >
      {children}
    </span>
  )
}

function NumberField({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  suffix?: string
  onChange: (value: number) => void
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wider text-text-muted">{label}</span>
      <span className="flex items-center gap-1.5">
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(event) => {
            const next = Number(event.target.value)
            if (Number.isFinite(next)) onChange(next)
          }}
          className="w-20 rounded border border-border bg-bg-deep px-2 py-1 font-mono text-sm text-text-primary focus:border-accent focus:outline-none"
        />
        {suffix && <span className="font-mono text-xs text-text-muted">{suffix}</span>}
      </span>
    </label>
  )
}

export function AgentsSettings() {
  const { providers, activeModel } = useProviderStore()
  const [teams, setTeams] = useState<AgentTeam[]>([])
  const [profiles, setProfiles] = useState<AgentProfile[]>([])
  const [activeTeamId, setActiveTeamId] = useState<string | null>(null)
  const [draft, setDraft] = useState<TeamDraft | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreatingTeam, setIsCreatingTeam] = useState(false)
  const [isSavingTeam, setIsSavingTeam] = useState(false)
  const [teamSaved, setTeamSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const [pendingProfileIds, setPendingProfileIds] = useState<string[]>([])
  const addMenuRef = useRef<HTMLDivElement>(null)
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const activeTeam = useMemo(
    () => teams.find((team) => team.id === activeTeamId) ?? null,
    [teams, activeTeamId]
  )

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setIsLoading(true)
      try {
        const [nextTeams, nextProfiles] = await Promise.all([
          window.jelico.agentTeams.list(),
          window.jelico.agentProfiles.list(),
        ])
        if (cancelled) return
        setTeams(nextTeams)
        setProfiles(nextProfiles)
        setActiveTeamId((current) =>
          current && nextTeams.some((team) => team.id === current) ? current : nextTeams[0]?.id ?? null
        )
      } catch (loadError) {
        if (!cancelled) setError(toErrorMessage(loadError))
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    setDraft(activeTeam ? draftFromTeam(activeTeam) : null)
  }, [activeTeam?.id, activeTeam?.updatedAt])

  useEffect(() => {
    setTeamSaved(false)
  }, [activeTeamId])

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!addMenuOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(event.target as Node)) {
        setAddMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [addMenuOpen])

  const modelOptions = useMemo(() => {
    const ids: string[] = []
    const push = (id?: string | null) => {
      const trimmed = id?.trim()
      if (trimmed && !ids.includes(trimmed)) ids.push(trimmed)
    }

    push(activeModel)
    for (const provider of providers) push(provider.defaultModel)
    return ids
  }, [providers, activeModel])

  const leadModel = activeModel?.trim() || modelOptions[0] || null

  const isDirty = useMemo(() => {
    if (!draft || !activeTeam) return false
    return (
      draft.name.trim() !== activeTeam.name ||
      draft.leadMode !== activeTeam.leadMode ||
      draft.councilTarget !== activeTeam.councilTarget ||
      draft.councilMaxRounds !== activeTeam.councilMaxRounds ||
      draft.councilMinReviewers !== activeTeam.councilMinReviewers
    )
  }, [draft, activeTeam])

  const markProfilePending = (id: string, pending: boolean) => {
    setPendingProfileIds((prev) =>
      pending ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((entry) => entry !== id)
    )
  }

  const handleCreateTeam = async () => {
    if (isCreatingTeam) return
    setIsCreatingTeam(true)
    setError(null)
    try {
      const created = await window.jelico.agentTeams.create({ name: `Team ${teams.length + 1}` })
      setTeams((prev) => [...prev, created])
      setActiveTeamId(created.id)
    } catch (createError) {
      setError(toErrorMessage(createError))
    } finally {
      setIsCreatingTeam(false)
    }
  }

  const handleSaveTeam = async () => {
    if (!activeTeam || !draft || isSavingTeam) return
    const name = draft.name.trim()
    if (!name) {
      setError('Team name is required.')
      return
    }

    setIsSavingTeam(true)
    setError(null)
    try {
      const updated = await window.jelico.agentTeams.update(activeTeam.id, { ...draft, name })
      if (updated) {
        setTeams((prev) => prev.map((team) => (team.id === updated.id ? updated : team)))
        setTeamSaved(true)
        if (savedTimerRef.current) clearTimeout(savedTimerRef.current)
        savedTimerRef.current = setTimeout(() => setTeamSaved(false), 2000)
      }
    } catch (saveError) {
      setError(toErrorMessage(saveError))
    } finally {
      setIsSavingTeam(false)
    }
  }

  const handleCancelTeam = () => {
    if (!activeTeam) return
    setDraft(draftFromTeam(activeTeam))
    setTeamSaved(false)
    setError(null)
  }

  const handleDeleteTeam = async () => {
    if (!activeTeam) return
    if (!window.confirm(`Delete team "${activeTeam.name}"?`)) return

    try {
      await window.jelico.agentTeams.delete(activeTeam.id)
      const remaining = teams.filter((team) => team.id !== activeTeam.id)
      setTeams(remaining)
      setActiveTeamId(remaining[0]?.id ?? null)
    } catch (deleteError) {
      setError(toErrorMessage(deleteError))
    }
  }

  const handleToggleProfile = async (profile: AgentProfile) => {
    const nextEnabled = !profile.enabled
    setProfiles((prev) =>
      prev.map((entry) => (entry.id === profile.id ? { ...entry, enabled: nextEnabled } : entry))
    )
    markProfilePending(profile.id, true)
    try {
      const updated = await window.jelico.agentProfiles.update(profile.id, { enabled: nextEnabled })
      if (updated) {
        setProfiles((prev) => prev.map((entry) => (entry.id === profile.id ? updated : entry)))
      }
    } catch (toggleError) {
      setProfiles((prev) => prev.map((entry) => (entry.id === profile.id ? profile : entry)))
      setError(toErrorMessage(toggleError))
    } finally {
      markProfilePending(profile.id, false)
    }
  }

  const handleProfileModelChange = async (profile: AgentProfile, value: string) => {
    const nextModel = value.trim() || null
    setProfiles((prev) =>
      prev.map((entry) => (entry.id === profile.id ? { ...entry, model: nextModel } : entry))
    )
    markProfilePending(profile.id, true)
    try {
      const updated = await window.jelico.agentProfiles.update(profile.id, { model: nextModel })
      if (updated) {
        setProfiles((prev) => prev.map((entry) => (entry.id === profile.id ? updated : entry)))
      }
    } catch (modelError) {
      setProfiles((prev) => prev.map((entry) => (entry.id === profile.id ? profile : entry)))
      setError(toErrorMessage(modelError))
    } finally {
      markProfilePending(profile.id, false)
    }
  }

  const handleAddPreset = async (preset: AgentPreset) => {
    setAddMenuOpen(false)
    setError(null)
    try {
      const created = await window.jelico.agentProfiles.create({
        name: preset.name,
        rolePrompt: preset.rolePrompt,
        mode: preset.mode,
        enabled: true,
      })
      setProfiles((prev) => [...prev, created])
    } catch (createError) {
      setError(toErrorMessage(createError))
    }
  }

  const handleDeleteProfile = async (profile: AgentProfile) => {
    if (!window.confirm(`Delete agent "${profile.name}"?`)) return

    try {
      await window.jelico.agentProfiles.delete(profile.id)
      setProfiles((prev) => prev.filter((entry) => entry.id !== profile.id))
    } catch (deleteError) {
      setError(toErrorMessage(deleteError))
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-text-muted">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading agents and teams...
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-medium text-text-primary">Agents &amp; Teams</h3>
        <p className="mt-1 max-w-xl text-sm text-text-muted">
          Set the lead agent and build a roster of specialists. Each role can inherit the lead&apos;s
          model or bring its own, and teams decide how they work together.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-error bg-bg-elevated px-3 py-2 text-sm text-error">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
          <span className="min-w-0 flex-1 break-words">{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="p-0.5 text-error transition-colors hover:text-text-primary"
            title="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {teams.map((team) => (
          <button
            key={team.id}
            type="button"
            onClick={() => setActiveTeamId(team.id)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              team.id === activeTeamId
                ? 'border-accent-dim bg-accent-glow text-accent'
                : 'border-border bg-bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary'
            }`}
          >
            {team.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => void handleCreateTeam()}
          disabled={isCreatingTeam}
          className="ml-auto flex items-center gap-1 rounded-full border border-dashed border-border px-3 py-1 text-xs text-text-muted transition-colors hover:border-border-strong hover:text-text-primary disabled:opacity-50"
        >
          {isCreatingTeam ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Plus className="h-3 w-3" />
          )}
          New team
        </button>
      </div>

      {!activeTeam || !draft ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-14 text-center">
          <Users className="h-7 w-7 text-text-muted" />
          <p className="mt-3 text-sm font-medium text-text-primary">No agent teams yet</p>
          <p className="mt-1 max-w-sm text-xs text-text-muted">
            Teams decide how the lead agent works with your roster of specialists.
          </p>
          <button
            type="button"
            onClick={() => void handleCreateTeam()}
            disabled={isCreatingTeam}
            className="mt-4 flex items-center gap-1.5 rounded-lg border border-accent-dim bg-accent-glow px-3 py-1.5 text-sm text-accent transition-colors hover:border-accent disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Create your first team
          </button>
        </div>
      ) : (
        <>
          <div className="rounded-lg border border-border-subtle bg-bg-surface p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-accent-dim bg-accent-glow text-accent">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-text-primary">
                  Jelico <span className="font-normal text-text-muted">- lead agent</span>
                </div>
                <div className="text-xs text-text-muted">Full toolset - plans, delegates and reviews</div>
              </div>
              <div className="ml-auto flex min-w-0 items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider text-text-muted">Model</span>
                <span
                  className="max-w-[14rem] truncate rounded border border-border bg-bg-elevated px-2 py-1 font-mono text-xs text-text-secondary"
                  title={leadModel || 'No model selected'}
                >
                  {leadModel || 'No model selected'}
                </span>
              </div>
            </div>

            <div className="my-3 h-px bg-border-subtle" />

            <div className="flex gap-0.5 rounded-md border border-border-subtle bg-bg-deep p-0.5">
              {LEAD_MODE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() =>
                    setDraft((current) => (current ? { ...current, leadMode: option.id } : current))
                  }
                  className={`flex-1 rounded px-3 py-1.5 text-xs transition-colors ${
                    draft.leadMode === option.id
                      ? 'bg-bg-elevated text-text-primary shadow-[inset_0_0_0_1px_var(--border)]'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <p className="mt-2 min-h-[1rem] text-xs text-text-muted">
              {LEAD_MODE_OPTIONS.find((option) => option.id === draft.leadMode)?.description ?? ''}
            </p>

            {draft.leadMode === 'council' && (
              <div className="mt-3 flex flex-wrap items-end gap-4 border-t border-border-subtle pt-3">
                <NumberField
                  label="Target score"
                  value={draft.councilTarget}
                  min={0}
                  max={10}
                  step={0.5}
                  suffix="/ 10"
                  onChange={(value) =>
                    setDraft((current) => (current ? { ...current, councilTarget: value } : current))
                  }
                />
                <NumberField
                  label="Max rounds"
                  value={draft.councilMaxRounds}
                  min={1}
                  max={20}
                  step={1}
                  onChange={(value) =>
                    setDraft((current) => (current ? { ...current, councilMaxRounds: value } : current))
                  }
                />
                <NumberField
                  label="Min reviewers"
                  value={draft.councilMinReviewers}
                  min={1}
                  max={10}
                  step={1}
                  onChange={(value) =>
                    setDraft((current) =>
                      current ? { ...current, councilMinReviewers: value } : current
                    )
                  }
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <h4 className="text-sm font-medium text-text-primary">Roster</h4>
            <span className="font-mono text-xs text-text-faint">
              {profiles.length} {profiles.length === 1 ? 'agent' : 'agents'}
            </span>
            <div ref={addMenuRef} className="relative ml-auto">
              <button
                type="button"
                onClick={() => setAddMenuOpen((open) => !open)}
                className="flex items-center gap-1 rounded border border-accent-dim px-2.5 py-1 text-xs text-accent transition-colors hover:bg-accent-glow"
              >
                <Plus className="h-3 w-3" />
                Add agent
              </button>
              {addMenuOpen && (
                <div className="absolute right-0 top-8 z-20 w-64 rounded-md border border-border bg-bg-elevated p-1 shadow-lg">
                  {AGENT_PRESETS.map((preset) => {
                    const Icon = preset.icon
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => void handleAddPreset(preset)}
                        className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-sm text-text-primary transition-colors hover:bg-bg-hover"
                      >
                        <Icon className="h-3.5 w-3.5 text-text-muted" />
                        <span className="min-w-0 flex-1 truncate">{preset.name}</span>
                        <span className="font-mono text-[10px] text-text-faint">
                          {MODE_LABELS[preset.mode]}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {profiles.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-8 text-center text-sm text-text-muted">
              No specialist agents yet. Add one from the presets above.
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {profiles.map((profile) => {
                const Icon = MODE_ICONS[profile.mode]
                const capability = capabilityForMode(profile.mode)
                const pending = pendingProfileIds.includes(profile.id)
                const options =
                  profile.model && !modelOptions.includes(profile.model)
                    ? [profile.model, ...modelOptions]
                    : modelOptions

                return (
                  <div
                    key={profile.id}
                    className="group rounded-md border border-border-subtle bg-bg-surface p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 flex-none items-center justify-center rounded bg-bg-elevated text-text-secondary">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-text-primary">
                        {profile.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProfile(profile)}
                        className="rounded p-1 text-text-muted opacity-0 transition-opacity hover:bg-bg-hover hover:text-error group-hover:opacity-100"
                        title={`Delete ${profile.name}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                      <Toggle
                        checked={profile.enabled}
                        disabled={pending}
                        title={profile.enabled ? `Disable ${profile.name}` : `Enable ${profile.name}`}
                        onChange={() => void handleToggleProfile(profile)}
                      />
                    </div>

                    <select
                      value={profile.model ?? ''}
                      onChange={(event) => void handleProfileModelChange(profile, event.target.value)}
                      disabled={pending}
                      className="mt-2 w-full rounded border border-border bg-bg-elevated px-2 py-1 font-mono text-xs text-text-primary focus:border-accent focus:outline-none disabled:opacity-60"
                    >
                      <option value="">Inherit lead</option>
                      {options.map((modelId) => (
                        <option key={modelId} value={modelId}>
                          {modelId}
                        </option>
                      ))}
                    </select>

                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      <Tag className={CAPABILITY_TAG_STYLES[capability]}>{capability}</Tag>
                      <Tag className="text-text-muted">{MODE_LABELS[profile.mode]}</Tag>
                      {profile.tools && (
                        <Tag className="text-text-faint">{profile.tools.length} tools</Tag>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <div className="sticky bottom-0 -mx-6 -mb-6 mt-2 flex items-center gap-2 border-t border-border bg-bg-surface px-6 py-3">
            <span className="text-[10px] uppercase tracking-wider text-text-muted">Team</span>
            <input
              type="text"
              value={draft.name}
              onChange={(event) =>
                setDraft((current) => (current ? { ...current, name: event.target.value } : current))
              }
              onKeyDown={(event) => {
                if (event.key === 'Enter') void handleSaveTeam()
              }}
              className="w-48 rounded border border-border bg-bg-deep px-2 py-1.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              placeholder="Team name"
            />
            <span className="hidden text-xs text-text-muted md:inline">
              Changes apply to new tasks in this team.
            </span>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleDeleteTeam()}
                className="rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-hover hover:text-error"
                title="Delete team"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleCancelTeam}
                disabled={!isDirty}
                className="rounded-lg px-3 py-1.5 text-sm text-text-secondary transition-colors hover:bg-bg-hover hover:text-text-primary disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSaveTeam()}
                disabled={!isDirty || isSavingTeam}
                className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm text-accent-foreground transition-colors hover:bg-accent-bright disabled:opacity-50"
              >
                {isSavingTeam ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : teamSaved && !isDirty ? (
                  <Check className="h-3.5 w-3.5" />
                ) : null}
                {teamSaved && !isDirty ? 'Saved' : 'Save team'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
