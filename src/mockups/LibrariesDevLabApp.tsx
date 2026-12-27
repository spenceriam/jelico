import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowLeft,
  Bot,
  ChevronDown,
  Folder,
  GitBranch,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  Pause,
  Play,
  Plus,
  SendHorizontal,
  Settings,
  Settings2,
  ShieldAlert,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react'
import { Message } from '../components/Chat/Message'
import { ModeSelector } from '../components/ModeSelector/ModeSelector'
import { useThemeStore } from '../stores/theme'
import { ActivityOrb, type ActivityOrbState } from '../components/StatusIndicators'
import { AgentAvatar } from '../components/Agents/AgentAvatar'
import { ApprovalCard, type ApprovalState } from '../components/Thread/ApprovalCard'
import { ThinkingBlock } from '../components/Thread/ThinkingBlock'
import sidebarBrandUrl from '../assets/branding/jelico-icon-v2-transparent.png'
import '../styles/globals.css'
import './libraries-dev-lab.css'

type MockupView = 'thread' | 'agents' | 'activity'

const MOCKUP_FONT_SCALE = '0.8571428571'

const ORB_STATES: Array<{ state: ActivityOrbState; label: string; use: string }> = [
  { state: 'working', label: 'Working', use: 'General tool activity' },
  { state: 'searching', label: 'Searching', use: 'File and web search' },
  { state: 'solving', label: 'Solving', use: 'Commands and validation' },
  { state: 'connecting', label: 'Connecting', use: 'Starting a conversation' },
  { state: 'breathing', label: 'Thinking', use: 'Provider reasoning' },
  { state: 'shaping', label: 'Shaping', use: 'Artifact and file writes' },
  { state: 'weaving', label: 'Weaving', use: 'Agent coordination' },
  { state: 'composing', label: 'Composing', use: 'Response drafting' },
  { state: 'listening', label: 'Listening', use: 'Future voice input' },
]

const PROFILES = [
  { id: 'security-reviewer', name: 'Security Reviewer', mode: 'security review', capability: 'read-only' },
  { id: 'design-critic', name: 'Design Critic', mode: 'review', capability: 'read-only' },
  { id: 'qa-engineer', name: 'QA Engineer', mode: 'execute', capability: 'execute' },
  { id: 'researcher', name: 'Researcher', mode: 'explore', capability: 'web' },
]

function MockSidebar({ onOpenAgents }: { onOpenAgents: () => void }) {
  return (
    <div className="pane-surface relative flex w-64 flex-none flex-col border-r border-border">
      <div className="px-3 pb-1 pt-3">
        <img src={sidebarBrandUrl} alt="Jelico" draggable={false} className="h-8 w-auto max-w-[332px] object-contain" />
      </div>
      <div className="px-2 pb-2">
        <div className="flex h-8 w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-text-secondary">
          <Plus className="h-4 w-4" />
          New chat
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3">
        <div className="mb-2 px-2 text-xs uppercase tracking-wider text-text-muted">Projects</div>
        <div className="mb-3">
          <div className="flex items-center gap-1">
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-r-md py-1.5 pl-5 pr-2 text-left text-text-primary">
              <ChevronDown className="h-3 w-3 flex-shrink-0 text-text-muted" />
              <Folder className="h-4 w-4 flex-shrink-0 text-text-muted" />
              <span className="truncate text-sm">/jelico</span>
            </div>
            <span className="p-1.5 text-text-muted"><Plus className="h-3 w-3" /></span>
          </div>
          <div className="ml-5 mt-1 border-l border-border-strong pl-2">
            <div className="mb-1 flex items-center justify-between px-2 text-[10px] uppercase tracking-[0.18em] text-text-faint">
              <span>In progress</span><span>1</span>
            </div>
            <div className="sidebar-conversation-row sidebar-conversation-status-in_progress sidebar-conversation-processing mb-1 flex cursor-default items-center gap-2 border-l-2 border-accent py-1.5 pl-2 pr-3 text-sm text-text-primary">
              <span className="w-4 flex-none" />
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <span className="sidebar-conversation-status-dot sidebar-conversation-status-dot-in_progress" aria-hidden="true" />
                <span className="truncate">Refine current activity states</span>
              </div>
            </div>
            <div className="mb-1 mt-3 flex items-center justify-between px-2 text-[10px] uppercase tracking-[0.18em] text-text-faint">
              <span>Done</span><span>2</span>
            </div>
            {['Document routing review', 'Agent team foundations'].map((title) => (
              <div key={title} className="mb-1 flex items-center gap-2 border-l-2 border-transparent py-1.5 pl-2 pr-3 text-sm text-text-secondary">
                <span className="w-4 flex-none" />
                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                  <span className="sidebar-conversation-status-dot sidebar-conversation-status-dot-done" aria-hidden="true" />
                  <span className="truncate">{title}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="p-2">
        <button type="button" onClick={onOpenAgents} className="flex h-8 w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-text-secondary transition-colors hover:bg-bg-hover hover:text-text-primary">
          <Settings className="h-4 w-4" />
          Settings
        </button>
      </div>
    </div>
  )
}

function MockHeader({ onOpenCanvas, onOpenAgents, sidebarVisible }: { onOpenCanvas: () => void; onOpenAgents: () => void; sidebarVisible: boolean }) {
  return (
    <header className="pane-surface flex h-[clamp(2.9rem,calc(3.5rem*var(--app-font-scale,1)),4.4rem)] flex-none items-center justify-between border-b border-border px-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex items-center gap-[0.55em] rounded-lg border border-transparent bg-transparent px-[0.9em] py-[0.45em] text-sm leading-tight text-text-secondary">
          <Folder className="h-[1.05em] w-[1.05em] text-text-muted" />
          <span className="text-text-primary">jelico</span>
          <ChevronDown className="h-[0.8em] w-[0.8em] text-text-muted" />
        </div>
        <div className="flex items-center gap-[0.4em] rounded-lg border border-transparent bg-transparent px-[0.9em] py-[0.45em] text-sm leading-tight text-text-secondary">
          <span>Kimi K3.1 Pro</span>
          <ChevronDown className="h-[0.8em] w-[0.8em] text-text-muted" />
        </div>
        <span className="p-[0.45em] text-text-muted"><Settings2 className="h-[1.05em] w-[1.05em]" /></span>
        <span className="text-xs text-text-muted">38% context</span>
        <div className="flex max-w-[220px] items-center gap-1.5 text-xs text-text-muted">
          <GitBranch className="h-[0.95em] w-[0.95em] flex-none" />
          <span className="truncate">feature/agent-platform-foundation</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={onOpenCanvas} className="rounded-md p-[0.55em] text-sm text-text-muted transition-colors hover:bg-bg-surface hover:text-text-primary" title="Show activity states">
          <PanelLeftOpen className="h-[1.15em] w-[1.15em]" />
        </button>
        {!sidebarVisible && (
          <button type="button" onClick={onOpenAgents} className="rounded-md p-[0.55em] text-sm text-text-muted transition-colors hover:bg-bg-surface hover:text-text-primary" title="Agent settings">
            <Settings className="h-[1.15em] w-[1.15em]" />
          </button>
        )}
      </div>
    </header>
  )
}

function MockComposer() {
  const [draft, setDraft] = useState('')
  const [note, setNote] = useState('')
  const [fullExecute, setFullExecute] = useState(false)
  const [reasoning, setReasoning] = useState('Default')

  const submit = () => {
    if (!draft.trim()) return
    setDraft('')
    setNote('Preview only. No message was sent.')
  }

  return (
    <div className="pane-surface flex-none border-t border-border">
      <div className="mx-auto w-full max-w-3xl px-4">
        <div className="rounded-xl border border-border bg-bg-elevated transition-colors focus-within:border-accent hover:border-border-strong">
          <div className="px-3 pb-2 pt-3">
            <textarea
              value={draft}
              onChange={(event) => { setDraft(event.target.value); setNote('') }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  submit()
                }
              }}
              placeholder="Ask anything..."
              rows={2}
              className="block max-h-[192px] min-h-[56px] w-full resize-none overflow-y-auto border-none bg-transparent px-1 pb-4 pt-1 text-sm leading-6 text-text-primary outline-none placeholder:text-text-muted"
            />
          </div>
          <div className="mx-3 border-t border-border-subtle" />
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-[0.75em] py-[0.6em]">
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setNote('File attachment is unavailable in this visual preview.')} aria-label="Attach files" className="rounded-lg p-[0.45em] text-text-muted transition-colors hover:bg-bg-hover hover:text-text-secondary">
                <Paperclip className="h-[1.15em] w-[1.15em]" />
              </button>
              <ModeSelector dropdown />
            </div>
            <div className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap px-1 text-center text-[13px] text-text-primary sm:px-2">
              {note || 'Enter to submit · Shift+Enter for new line | Ctrl+K for commands'}
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setReasoning((value) => value === 'Default' ? 'High' : 'Default')} className="rounded-md px-1.5 py-1 text-xs text-text-muted hover:bg-bg-hover hover:text-text-secondary" aria-label={`Reasoning: ${reasoning}`}>{reasoning}</button>
              <button type="button" onClick={() => setFullExecute((value) => !value)} aria-pressed={fullExecute} className={`inline-flex h-[2.2em] items-center gap-1.5 rounded-full border px-2.5 text-[0.76rem] font-medium ${fullExecute ? 'border-warning/70 bg-warning/15 text-warning' : 'border-border-subtle bg-bg-surface text-text-muted'}`}>
                <ShieldAlert className="h-[1em] w-[1em]" />Full Execute
              </button>
              <button type="button" onClick={submit} disabled={!draft.trim()} aria-label="Preview send without sending a message" className="inline-flex h-[2.2em] w-[2.2em] items-center justify-center rounded-full bg-accent text-accent-foreground disabled:opacity-50">
                <SendHorizontal className="h-[1.05em] w-[1.05em]" strokeWidth={2.25} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ActivityCanvas({ paused, onTogglePaused }: { paused: boolean; onTogglePaused: () => void }) {
  return (
    <aside className="ldl-activity-canvas pane-surface flex-none overflow-y-auto border-l border-border">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <div className="text-sm font-medium text-text-primary">Activity states</div>
          <div className="text-xs text-text-muted">Libraries.dev reference</div>
        </div>
        <button type="button" onClick={onTogglePaused} className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs text-text-secondary hover:bg-bg-hover">
          {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          {paused ? 'Resume' : 'Pause'}
        </button>
      </div>
      <div className="p-3">
        <p className="mb-3 text-xs leading-relaxed text-text-muted">Reference only. Production uses one appropriate state beside real status text.</p>
        <div className="space-y-1">
          {ORB_STATES.map(({ state, label, use }) => (
            <div key={state} className="flex min-h-9 items-center gap-3 rounded-md px-2 py-1 hover:bg-bg-hover">
              <ActivityOrb state={state} paused={paused} />
              <div className="min-w-0">
                <div className="text-xs font-medium text-text-primary">{label}</div>
                <div className="text-[10px] text-text-muted">{use}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}

function ThreadView({ showActivity, onShowActivity, onOpenAgents, sidebarVisible }: { showActivity: boolean; onShowActivity: () => void; onOpenAgents: () => void; sidebarVisible: boolean }) {
  const [approvalState, setApprovalState] = useState<ApprovalState>('pending')
  const [activityPaused, setActivityPaused] = useState(false)
  const now = Date.now()

  return (
    <>
      <MockHeader onOpenCanvas={onShowActivity} onOpenAgents={onOpenAgents} sidebarVisible={sidebarVisible} />
      <div className="flex min-h-0 flex-1">
        <div
          className="chat-font-scale flex min-w-0 flex-1 flex-col bg-[color-mix(in_srgb,var(--bg-void)_84%,var(--bg-surface)_16%)]"
          style={{ '--chat-font-scale': MOCKUP_FONT_SCALE } as CSSProperties}
        >
          <div className="min-h-0 flex-1 overflow-y-auto select-text">
            <div className="w-full px-[26px] py-6 md:px-[42px] lg:px-[58px] xl:px-[110px]">
              <div className="space-y-4">
                <Message
                  message={{ id: 'mock-user', role: 'user', content: "Keep Jelico's identity, but make the interface calmer and less chunky.", createdAt: now }}
                  userName="Spencer"
                />
                <Message
                  message={{
                    id: 'mock-assistant',
                    role: 'assistant',
                    content: "I kept Jelico's shell and behavior, then reduced avatar weight, message spacing, tool chrome, and composer controls. Activity effects stay tied to real work.",
                    createdAt: now,
                    toolCalls: [
                      { id: 'mock-search', name: 'search_content', args: { pattern: 'ActivityOrb' }, status: 'complete' },
                      { id: 'mock-read', name: 'read_file', args: { path: 'src/components/Thread/ThinkingBlock.tsx' }, status: 'complete' },
                    ],
                    toolResults: [
                      { toolCallId: 'mock-search', result: { matches: [{ path: 'src/components/StatusIndicators/ActivityOrb.tsx', line: 1 }] } },
                      { toolCallId: 'mock-read', result: 'ActivityOrb state="breathing"' },
                    ],
                  }}
                />
              </div>
              <div className="mt-4">
                <ThinkingBlock
                  status="thinking"
                  text="Verify the existing layout first, then make the smallest useful change to activity and approval states."
                />
              </div>
              <ApprovalCard
                toolName="execute_command"
                action="Run: npm run test:targeted"
                preview="Validates the activity, approval, and agent-profile changes. No command runs from this mockup."
                state={approvalState}
                onAllowOnce={() => setApprovalState('approved')}
                onAllowSession={() => setApprovalState('approved')}
                onAllowProject={() => setApprovalState('approved')}
                onDeny={() => setApprovalState('denied')}
              />
              {approvalState !== 'pending' && (
                <button type="button" onClick={() => setApprovalState('pending')} className="mb-3 rounded-md border border-border px-2 py-1 text-xs text-text-secondary hover:bg-bg-hover">Reset approval preview</button>
              )}
              <div className="sticky bottom-0 z-10 mt-4 flex items-center gap-2 bg-bg-void py-1">
                <ActivityOrb state="solving" />
                <span className="text-sm text-text-secondary">Running command...</span>
                <span className="text-sm text-text-muted">(4.2s)</span>
              </div>
            </div>
          </div>
          <MockComposer />
        </div>
        {showActivity && <ActivityCanvas paused={activityPaused} onTogglePaused={() => setActivityPaused((value) => !value)} />}
      </div>
    </>
  )
}

function AgentSettings({ onClose }: { onClose: () => void }) {
  const [leadMode, setLeadMode] = useState('orchestrator')
  const [saved, setSaved] = useState(false)
  const dialogRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href]'
      ) ?? [])
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus()
    }
  }, [onClose])

  return (
    <div className="ldl-settings-backdrop" role="presentation">
      <section ref={dialogRef} className="ldl-settings" role="dialog" aria-modal="true" aria-label="Agents and Teams settings">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-medium text-text-primary">Agents & Teams</h2>
            <p className="mt-0.5 text-xs text-text-muted">Reusable specialist roles and team coordination.</p>
          </div>
          <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="Close settings" className="rounded-md p-1.5 text-text-muted hover:bg-bg-hover hover:text-text-primary"><X className="h-4 w-4" /></button>
        </div>
        <div className="flex min-h-0 flex-1">
          <nav className="w-48 flex-none border-r border-border p-3">
            <div className="rounded-md bg-bg-elevated px-3 py-2 text-sm text-accent">Agents & Teams</div>
            <div className="mt-1 px-3 py-2 text-sm text-text-muted">Providers</div>
            <div className="px-3 py-2 text-sm text-text-muted">Permissions</div>
          </nav>
          <div className="min-w-0 flex-1 space-y-5 overflow-y-auto p-5">
            <div className="rounded-lg border border-border-subtle bg-bg-surface p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-accent-dim bg-accent-glow text-accent"><Sparkles className="h-4 w-4" /></div>
                <div>
                  <div className="text-sm font-medium text-text-primary">Jelico <span className="font-normal text-text-muted">- lead agent</span></div>
                  <div className="text-xs text-text-muted">Full toolset - plans, delegates and reviews</div>
                </div>
              </div>
              <div className="my-3 h-px bg-border-subtle" />
              <div className="flex gap-0.5 rounded-md border border-border-subtle bg-bg-deep p-0.5">
                {['orchestrator', 'council', 'swarm'].map((mode) => (
                  <button type="button" key={mode} onClick={() => { setLeadMode(mode); setSaved(false) }} className={`flex-1 rounded px-3 py-1.5 text-xs capitalize transition-colors ${leadMode === mode ? 'bg-bg-elevated text-text-primary shadow-[inset_0_0_0_1px_var(--border)]' : 'text-text-secondary hover:text-text-primary'}`}>{mode}</button>
                ))}
              </div>
              <p className="mt-2 min-h-4 text-xs text-text-muted">Lead plans, delegates step by step and reviews each result before moving on.</p>
            </div>
            <div>
              <div className="mb-2 flex items-center gap-2">
                <h3 className="text-sm font-medium text-text-primary">Roster</h3>
                <span className="font-mono text-xs text-text-faint">4 agents</span>
                <span className="ml-auto text-xs text-text-muted">Static profile previews</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {PROFILES.map((profile) => {
                  return (
                    <div key={profile.id} className="rounded-md border border-border-subtle bg-bg-surface p-3">
                      <div className="flex items-center gap-2">
                        <AgentAvatar id={profile.id} name={profile.name} size={32} />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-text-primary">{profile.name}</span>
                        <Users className="h-3.5 w-3.5 text-text-muted" />
                      </div>
                      <div className="mt-2 rounded border border-border bg-bg-elevated px-2 py-1 font-mono text-xs text-text-secondary">Inherit lead</div>
                      <div className="mt-2 flex items-center gap-2 text-[10px]">
                        <span className="text-text-secondary">{profile.capability}</span>
                        <span className="text-text-muted">{profile.mode}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="flex items-center gap-3 border-t border-border pt-3">
              <button type="button" onClick={() => setSaved(true)} className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground">Save team</button>
              <span className="text-xs text-text-muted" aria-live="polite">{saved ? 'Saved locally in this mockup only.' : `${leadMode} preview`}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default function LibrariesDevLabApp() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [view, setView] = useState<MockupView>('thread')
  const [sidebarVisible, setSidebarVisible] = useState(true)
  const [agentsOpen, setAgentsOpen] = useState(false)
  const setThemeMode = useThemeStore((state) => state.setMode)

  useEffect(() => {
    setThemeMode(theme)
    document.documentElement.dataset.theme = theme
  }, [theme, setThemeMode])

  const closeAgents = useCallback(() => setAgentsOpen(false), [])

  return (
    <div
      className="ldl-harness-root"
      style={{ '--app-font-scale': MOCKUP_FONT_SCALE, '--chat-font-scale': MOCKUP_FONT_SCALE } as CSSProperties}
    >
      <div className="ldl-harness">
        <a href="./index.html" className="ldl-harness-link"><ArrowLeft size={13} />Mockups</a>
        <span className="ldl-harness-label">Compact Jelico UI</span>
        <nav className="ldl-harness-tabs" aria-label="Mockup view">
          <button type="button" className={view === 'thread' ? 'active' : ''} onClick={() => { setView('thread'); setAgentsOpen(false) }}><Bot size={13} />Conversation</button>
          <button type="button" className={view === 'activity' ? 'active' : ''} onClick={() => { setView('activity'); setAgentsOpen(false) }}><Sparkles size={13} />Activity states</button>
          <button type="button" className={agentsOpen ? 'active' : ''} onClick={() => setAgentsOpen(true)}><Users size={13} />Agents & Teams</button>
        </nav>
        <button type="button" className="ldl-harness-theme" onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
      <div className="ldl-app app-font-scale">
        <button type="button" onClick={() => setSidebarVisible((value) => !value)} className={`ldl-sidebar-toggle ${sidebarVisible ? 'visible' : ''}`} title={sidebarVisible ? 'Collapse sidebar' : 'Expand sidebar'}>
          {sidebarVisible ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
        </button>
        {sidebarVisible && <MockSidebar onOpenAgents={() => setAgentsOpen(true)} />}
        <main className="relative flex min-w-0 flex-1 flex-col">
          <ThreadView showActivity={view === 'activity'} onShowActivity={() => setView('activity')} onOpenAgents={() => setAgentsOpen(true)} sidebarVisible={sidebarVisible} />
        </main>
        {agentsOpen && <AgentSettings onClose={closeAgents} />}
      </div>
    </div>
  )
}

