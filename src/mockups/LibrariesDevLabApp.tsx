import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type MutableRefObject } from 'react'
import {
  ArrowLeft,
  Bot,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Folder,
  GitBranch,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Paperclip,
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
// Store-free preview message markup mirrors the production message hierarchy.
import { useDialogFocus } from '../lib/useDialogFocus'
// Preview-only state stays isolated from production stores.
import { ActivityOrb } from '../components/StatusIndicators'
import { AgentAvatar } from '../components/Agents/AgentAvatar'
import { ApprovalCard, type ApprovalState } from '../components/Thread/ApprovalCard'
import { ThinkingBlock } from '../components/Thread/ThinkingBlock'
import sidebarBrandUrl from '../assets/branding/jelico-icon-v2-transparent.png'
import '../styles/globals.css'
import './libraries-dev-lab.css'

type MockupView = 'thread' | 'canvas'

const MOCKUP_FONT_SCALE = '0.8571428571'

function getSidebarPreferenceKey(isCompact: boolean) {
  return `jelico:mockup:sidebarCollapsed:${isCompact ? 'compact' : 'desktop'}`
}

function readSidebarPreference(isCompact: boolean) {
  const stored = localStorage.getItem(getSidebarPreferenceKey(isCompact))
  return stored === null ? !isCompact : stored !== 'true'
}

// Activity effects appear only beside real status in this preview.
const PROFILES = [
  { id: 'security-reviewer', name: 'Security Reviewer', mode: 'security review', capability: 'read-only' },
  { id: 'design-critic', name: 'Design Critic', mode: 'review', capability: 'read-only' },
  { id: 'qa-engineer', name: 'QA Engineer', mode: 'execute', capability: 'execute' },
  { id: 'researcher', name: 'Researcher', mode: 'explore', capability: 'web' },
]

function PreviewUserMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center justify-end gap-2.5">
      <div className="max-w-[80%] rounded-xl bg-bg-hover px-3 py-2.5 text-sm text-text-primary">{children}</div>
      <div className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-bg-elevated text-xs text-text-secondary">S</div>
    </div>
  )
}

function PreviewToolRow({ label }: { label: string }) {
  return (
    <div className="flex max-w-[720px] items-center gap-2 border-b border-border-subtle px-2 py-1.5 last:border-b-0">
      <ChevronRight className="h-4 w-4 flex-none text-text-muted" />
      <span className="flex-1 truncate text-sm font-medium text-text-primary">{label}</span>
      <CheckCircle className="h-4 w-4 flex-none text-success opacity-60" />
    </div>
  )
}

function PreviewAssistantMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2.5">
      <div className="flex h-6 w-6 flex-none items-center justify-center rounded-full border border-accent text-xs font-semibold text-accent">J</div>
      <div className="min-w-0 max-w-full flex-1">
        <div className="max-w-[80%] text-sm leading-relaxed text-text-primary">{children}</div>
        <div className="mt-2">
          <PreviewToolRow label={'Search Content: "ActivityOrb"'} />
          <PreviewToolRow label="Read File: Thread/ThinkingBlock.tsx" />
        </div>
      </div>
    </div>
  )
}

function MockSidebar({ onOpenAgents, onCollapse, collapseButtonRef, approvalState, dialogRef, overlayOpen }: { onOpenAgents: () => void; onCollapse: () => void; collapseButtonRef: MutableRefObject<HTMLButtonElement | null>; approvalState: ApprovalState; dialogRef: MutableRefObject<HTMLDivElement | null>; overlayOpen: boolean }) {
  return (
    <div ref={dialogRef} role={overlayOpen ? 'dialog' : undefined} aria-modal={overlayOpen ? true : undefined} aria-label="Conversation sidebar" tabIndex={-1} className="ldl-mock-sidebar pane-surface relative flex w-64 flex-none flex-col border-r border-border">
      <div className="flex items-start justify-between px-3 pb-1 pt-3">
        <img src={sidebarBrandUrl} alt="Jelico" draggable={false} className="h-8 w-auto max-w-[332px] object-contain" />
        <button ref={collapseButtonRef} type="button" onClick={onCollapse} aria-label="Collapse sidebar" className="rounded-md p-1.5 text-text-muted hover:bg-bg-hover hover:text-text-primary">
          <PanelLeftClose className="h-4 w-4" />
        </button>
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
              <span>{approvalState === 'pending' ? 'Waiting for input' : approvalState === 'approved' ? 'In progress' : 'Needs attention'}</span><span>1</span>
            </div>
            <div className={`sidebar-conversation-row ${approvalState === 'pending' ? 'sidebar-conversation-status-waiting' : approvalState === 'approved' ? 'sidebar-conversation-status-in_progress sidebar-conversation-processing' : 'sidebar-conversation-status-error'} mb-1 flex cursor-default items-center gap-2 border-l-2 border-accent py-1.5 pl-2 pr-3 text-sm text-text-primary`}>
              <span className="w-4 flex-none" />
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <span className={`sidebar-conversation-status-dot ${approvalState === 'pending' ? 'sidebar-conversation-status-dot-waiting' : approvalState === 'approved' ? 'sidebar-conversation-status-dot-in_progress' : 'sidebar-conversation-status-dot-error'}`} aria-hidden="true" />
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
        <button type="button" onClick={onOpenAgents} aria-label="Settings" aria-haspopup="dialog" className="flex h-8 w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-text-secondary transition-colors hover:bg-bg-hover hover:text-text-primary">
          <Settings className="h-4 w-4" />
          Settings
        </button>
      </div>
    </div>
  )
}

function MockHeader({ onToggleCanvas, onOpenAgents, sidebarVisible, canvasOpen, overlayOpen }: { onToggleCanvas: () => void; onOpenAgents: () => void; sidebarVisible: boolean; canvasOpen: boolean; overlayOpen: boolean }) {
  return (
    <header {...{ inert: overlayOpen ? '' : undefined }} aria-hidden={overlayOpen} className="pane-surface flex h-[clamp(2.9rem,calc(3.5rem*var(--app-font-scale,1)),4.4rem)] flex-none items-center justify-between border-b border-border px-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex min-w-0 items-center gap-[0.55em] rounded-lg border border-transparent bg-transparent px-[0.9em] py-[0.45em] text-sm leading-tight text-text-secondary">
          <Folder className="h-[1.05em] w-[1.05em] flex-none text-text-muted" />
          <span className="truncate text-text-primary">jelico</span>
          <ChevronDown className="h-[0.8em] w-[0.8em] text-text-muted" />
        </div>
        <div className="hidden items-center gap-[0.4em] rounded-lg border border-transparent bg-transparent px-[0.9em] py-[0.45em] text-sm leading-tight text-text-secondary sm:flex">
          <span className="whitespace-nowrap">Kimi K3.1 Pro</span>
          <ChevronDown className="h-[0.8em] w-[0.8em] text-text-muted" />
        </div>
        <span className="hidden p-[0.45em] text-text-muted sm:inline"><Settings2 className="h-[1.05em] w-[1.05em]" /></span>
        <span className="hidden text-xs text-text-muted lg:inline">38% context</span>
        <div className="hidden max-w-[220px] items-center gap-1.5 text-xs text-text-muted lg:flex">
          <GitBranch className="h-[0.95em] w-[0.95em] flex-none" />
          <span className="truncate">feature/agent-platform-foundation</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleCanvas}
          aria-label={canvasOpen ? 'Hide Canvas' : 'Show Canvas'}
          aria-expanded={canvasOpen}
          className="rounded-md p-[0.55em] text-sm text-text-muted transition-colors hover:bg-bg-surface hover:text-text-primary"
          title={canvasOpen ? 'Hide Canvas' : 'Show Canvas'}
        >
          {canvasOpen ? <PanelRightClose className="h-[1.15em] w-[1.15em]" /> : <PanelRightOpen className="h-[1.15em] w-[1.15em]" />}
        </button>
        {!sidebarVisible && (
          <button type="button" onClick={onOpenAgents} aria-label="Agent settings" aria-haspopup="dialog" className="rounded-md p-[0.55em] text-sm text-text-muted transition-colors hover:bg-bg-surface hover:text-text-primary" title="Agent settings">
            <Settings className="h-[1.15em] w-[1.15em]" />
          </button>
        )}
      </div>
    </header>
  )
}

function MockComposer({ mode, onModeChange, fullExecute, onToggleFullExecute }: { mode: string; onModeChange: (mode: string) => void; fullExecute: boolean; onToggleFullExecute: () => void }) {
  const [draft, setDraft] = useState('')
  const [note, setNote] = useState('')
  const [reasoning, setReasoning] = useState('Default')

  const submit = () => {
    if (!draft.trim()) return
    setDraft('')
    setNote('Preview only. No message was sent.')
  }

  return (
    <div className="pane-surface flex-none border-t border-border pb-3">
      <div className="mx-auto w-full max-w-3xl px-4">
        <div className="flex justify-center rounded-t-xl border-x border-t border-border bg-bg-surface">
          <div className="flex flex-wrap justify-center rounded-lg bg-bg-surface">
            {['Auto', 'Plan', 'Explore', 'Review'].map((item, index) => (
              <button type="button" key={item} onClick={() => onModeChange(item)} aria-pressed={mode === item} className={`rounded-md px-3 py-1.5 text-xs ${mode === item ? 'bg-accent-glow text-accent-bright ring-1 ring-inset ring-accent' : 'text-text-muted hover:text-text-secondary'}`}>
                {item}<span aria-hidden="true" className={`ldl-mode-hint ml-1 text-[0.75em] ${mode === item ? 'text-text-secondary' : 'text-text-faint'}`}>{['A', 'P', 'E', 'R'][index]}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-b-xl border border-border bg-bg-elevated transition-colors focus-within:border-accent hover:border-border-strong">
          <div className="px-3 pb-2 pt-3">
            <textarea
              value={draft}
              onChange={(event) => { setDraft(event.target.value); setNote('') }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing || event.keyCode === 229) return
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  submit()
                }
              }}
              placeholder="Message Jelico..."
              aria-label="Message Jelico"
              rows={2}
              className="block max-h-[192px] min-h-[56px] w-full resize-none overflow-y-auto border-none bg-transparent px-1 pb-1 pt-1 text-sm leading-6 text-text-primary outline-none placeholder:text-text-muted"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-[0.75em] py-[0.6em]">
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setNote('File attachment is unavailable in this visual preview.')} aria-label="Attach files" className="rounded-lg p-[0.45em] text-text-muted transition-colors hover:bg-bg-hover hover:text-text-secondary">
                <Paperclip className="h-[1.15em] w-[1.15em]" />
              </button>
            </div>
            <div className={`min-w-0 flex-1 text-center text-[10px] text-text-faint ${note ? 'order-last basis-full sm:order-none sm:basis-auto' : ''}`} aria-live="polite">
              {note}
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setReasoning((value) => value === 'Default' ? 'High' : 'Default')} className="min-h-6 rounded-md px-1.5 py-1 text-xs text-text-muted hover:bg-bg-hover hover:text-text-secondary" aria-label={`Reasoning: ${reasoning}`}>{reasoning}<ChevronDown className="ml-1 inline h-3 w-3" /></button>
              <button type="button" onClick={onToggleFullExecute} aria-pressed={fullExecute} title="Full Execute (X)" aria-label="Full Execute (X)" className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs font-medium ${fullExecute ? 'border-warning bg-bg-hover text-text-primary' : 'border-transparent bg-transparent text-text-muted hover:bg-bg-hover'}`}>
                <ShieldAlert className="h-[1em] w-[1em]" />Full Execute
              </button>
              <button type="button" onClick={submit} disabled={!draft.trim()} aria-label="Preview send without sending a message" className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${draft.trim() ? 'bg-accent text-accent-foreground' : 'bg-bg-hover text-text-muted'}`}>
                <SendHorizontal className="h-[1.05em] w-[1.05em]" strokeWidth={2.25} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function CanvasPreview({ onClose, approvalState, overlayOpen }: { onClose: () => void; approvalState: ApprovalState; overlayOpen: boolean }) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview')
  const canvasRef = useRef<HTMLElement>(null)
  useDialogFocus(overlayOpen, canvasRef, onClose, undefined, undefined, { background: true, restoreFocus: false })

  return (
    <aside ref={canvasRef} role={overlayOpen ? 'dialog' : undefined} aria-modal={overlayOpen ? true : undefined} aria-label="Canvas preview" tabIndex={-1} className="ldl-canvas-preview pane-surface flex-none overflow-y-auto border-l border-border">
      <div className="flex h-11 items-center justify-between border-b border-border px-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-medium text-text-primary">activity-summary.md</div>
          <div className="text-xs text-text-muted">Document</div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close Canvas" className="rounded p-1 text-text-muted hover:bg-bg-hover hover:text-text-primary"><X className="h-4 w-4" /></button>
      </div>
      <div className="flex gap-1 border-b border-border px-3 py-1.5" role="group" aria-label="Canvas view">
        {(['preview', 'code'] as const).map((item) => (
          <button type="button" key={item} onClick={() => setTab(item)} aria-pressed={tab === item} className={`min-h-6 rounded px-2 py-1 text-xs capitalize ${tab === item ? 'bg-bg-elevated text-text-primary' : 'text-text-muted hover:text-text-primary'}`}>{item}</button>
        ))}
      </div>
      {tab === 'preview' ? (
        <article className="p-4 text-sm text-text-primary">
          <h2 className="mb-2 text-base font-medium">Activity summary</h2>
          <p className="mb-3 leading-relaxed text-text-secondary">
            {approvalState === 'pending'
              ? 'Two read-only checks completed. The command is waiting for approval before it can run.'
              : approvalState === 'approved'
                ? 'Approval granted. The command is running.'
                : 'The command was denied and did not run.'}
          </p>
          <ul className="space-y-2 text-xs text-text-secondary">
            <li>Search content <span className="text-text-muted">complete</span></li>
            <li>Read ThinkingBlock.tsx <span className="text-text-muted">complete</span></li>
            <li>Run targeted tests <span className="text-text-muted">{approvalState === 'pending' ? 'waiting' : approvalState === 'approved' ? 'running' : 'denied'}</span></li>
          </ul>
        </article>
      ) : (
        <pre className="p-4 font-mono text-xs leading-relaxed text-text-secondary"><code>{`# Activity summary\n\n- Search content: complete\n- Read ThinkingBlock.tsx: complete\n- Run targeted tests: ${approvalState === 'approved' ? 'running' : approvalState}`}</code></pre>
      )}
    </aside>
  )
}

function ThreadView({ canvasOpen, onToggleCanvas, onCloseCanvas, onOpenAgents, sidebarVisible, approvalState, setApprovalState, overlayOpen }: { canvasOpen: boolean; onToggleCanvas: () => void; onCloseCanvas: () => void; onOpenAgents: () => void; sidebarVisible: boolean; approvalState: ApprovalState; setApprovalState: (state: ApprovalState) => void; overlayOpen: boolean }) {
  const [mode, setMode] = useState('Auto')
  const [fullExecute, setFullExecute] = useState(false)

  const resetApproval = () => {
    setApprovalState('pending')
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('.tc-approval-badge')?.focus()
    })
  }

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      if (document.querySelector('[aria-modal="true"]') || overlayOpen) return
      const activeElement = document.activeElement
      if (activeElement && (
        activeElement.tagName === 'INPUT' ||
        activeElement.tagName === 'TEXTAREA' ||
        activeElement.tagName === 'SELECT' ||
        (activeElement as HTMLElement).isContentEditable
      )) return

      const key = event.key.toLowerCase()
      if (key === 'x') {
        event.preventDefault()
        setFullExecute((value) => !value)
        return
      }
      const shortcuts: Record<string, string> = { a: 'Auto', p: 'Plan', e: 'Explore', r: 'Review' }
      const nextMode = shortcuts[key]
      if (nextMode) {
        event.preventDefault()
        setMode(nextMode)
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [overlayOpen])

  return (
    <>
      <MockHeader onToggleCanvas={canvasOpen ? onCloseCanvas : onToggleCanvas} onOpenAgents={onOpenAgents} sidebarVisible={sidebarVisible} canvasOpen={canvasOpen} overlayOpen={overlayOpen} />
      <div className="flex min-h-0 flex-1">
        <div
          className="chat-font-scale flex min-w-0 flex-1 flex-col bg-[color-mix(in_srgb,var(--bg-void)_84%,var(--bg-surface)_16%)]"
          style={{ '--chat-font-scale': MOCKUP_FONT_SCALE } as CSSProperties}
          {...{ inert: overlayOpen ? '' : undefined }}
          aria-hidden={overlayOpen}
        >
          <div className="min-h-0 flex-1 overflow-y-auto select-text">
            <div className="w-full px-[26px] py-6 md:px-[42px] lg:px-[58px] xl:px-[110px]">
              <div className="space-y-4">
                <PreviewUserMessage>Keep Jelico's identity, but make the interface calmer and less chunky.</PreviewUserMessage>
                <PreviewAssistantMessage>
                  I kept Jelico's shell and behavior, then reduced avatar weight, message spacing, tool chrome, and composer controls. Activity effects stay tied to real work.
                </PreviewAssistantMessage>
              </div>
              <div className="ml-[34px] mt-4">
                <ThinkingBlock
                  status="done"
                  summary="Thought for 2 seconds"
                  text="Verify the existing layout first, then make the smallest useful change to activity and approval states."
                />
              </div>
              <div className="ml-[34px]">
                <ApprovalCard
                toolName="execute_command"
                action="npm run test:targeted"
                preview="Validates the activity, approval, and agent-profile changes. No command runs from this mockup."
                state={approvalState}
                onAllowOnce={() => setApprovalState('approved')}
                onAllowSession={() => setApprovalState('approved')}
                onAllowProject={() => setApprovalState('approved')}
                onDeny={() => setApprovalState('denied')}
                />
              </div>
              {approvalState !== 'pending' && (
                <button type="button" onClick={resetApproval} className="mb-3 min-h-6 rounded-md border border-border px-2 py-1 text-xs text-text-secondary hover:bg-bg-hover">Reset approval preview</button>
              )}
              {approvalState !== 'pending' && (
                <div className="mt-4 flex items-center gap-2 py-1" role="status" aria-live="polite">
                  {approvalState === 'approved' ? (
                    <>
                      <ActivityOrb state="solving" />
                      <span className="text-sm text-text-secondary">Running command...</span>
                    </>
                  ) : (
                    <span className="text-sm text-text-secondary">Command {approvalState}</span>
                  )}
                </div>
              )}
            </div>
          </div>
          <MockComposer mode={mode} onModeChange={setMode} fullExecute={fullExecute} onToggleFullExecute={() => setFullExecute((value) => !value)} />
        </div>
        {canvasOpen && <CanvasPreview onClose={onCloseCanvas} approvalState={approvalState} overlayOpen={overlayOpen} />}
      </div>
    </>
  )
}

function AgentSettings({ onClose }: { onClose: () => void }) {
  const [leadMode, setLeadMode] = useState('orchestrator')
  const [saved, setSaved] = useState(false)
  const leadModeDescription = {
    orchestrator: 'Lead plans, delegates step by step and reviews each result before moving on.',
    council: 'Independent reviewers score the work and the lead addresses their findings.',
    swarm: 'Lead splits independent work across specialists and merges the results.',
  }[leadMode]
  const dialogRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useDialogFocus(true, dialogRef, onClose, closeButtonRef)

  return (
    <div className="ldl-settings-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) event.preventDefault() }}>
      <section ref={dialogRef} className="ldl-settings" role="dialog" aria-modal="true" aria-label="Agents and Teams settings" tabIndex={-1}>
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
                  <button type="button" key={mode} onClick={() => { setLeadMode(mode); setSaved(false) }} aria-pressed={leadMode === mode} title={mode} className={`min-w-0 flex-1 truncate rounded px-2 py-1.5 text-xs capitalize transition-colors ${leadMode === mode ? 'bg-bg-elevated text-text-primary shadow-[inset_0_0_0_1px_var(--border)]' : 'text-text-secondary hover:text-text-primary'}`}>{mode}</button>
                ))}
              </div>
              <p className="mt-2 min-h-4 text-xs text-text-muted">{leadModeDescription}</p>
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
  const viewRef = useRef(view)
  viewRef.current = view
  const [approvalState, setApprovalState] = useState<ApprovalState>('pending')
  const [isCompactViewport, setIsCompactViewport] = useState(() => window.matchMedia('(max-width: 900px)').matches)
  const [sidebarVisible, setSidebarVisible] = useState(() => readSidebarPreference(isCompactViewport))
  const [agentsOpen, setAgentsOpen] = useState(false)
  const sidebarToggleRef = useRef<HTMLButtonElement>(null)
  const canvasOpenerRef = useRef<HTMLElement | null>(null)
  const collapseButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 900px)')
    const update = () => {
      const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : null
      const compact = media.matches
      const nextSidebarVisible = compact && viewRef.current === 'canvas' ? false : readSidebarPreference(compact)
      if (compact && viewRef.current === 'canvas') {
        localStorage.setItem(getSidebarPreferenceKey(true), 'true')
      }
      setIsCompactViewport(compact)
      setSidebarVisible(nextSidebarVisible)
      requestAnimationFrame(() => {
        if (!activeElement || activeElement.isConnected) return
        const fallback = nextSidebarVisible ? collapseButtonRef.current : sidebarToggleRef.current
        fallback?.focus()
      })
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.classList.toggle('light', theme === 'light')
    document.documentElement.dataset.theme = theme
  }, [theme])

  const closeAgents = useCallback(() => setAgentsOpen(false), [])
  const isOverlayOpen = isCompactViewport && (sidebarVisible || view === 'canvas')
  useEffect(() => {
    if (isCompactViewport && view === 'canvas') {
      localStorage.setItem(getSidebarPreferenceKey(true), 'true')
      setSidebarVisible(false)
    }
  }, [isCompactViewport, view])
  const sidebarDialogRef = useRef<HTMLDivElement>(null)
  const toggleCanvasView = useCallback(() => {
    const next = view === 'canvas' ? 'thread' : 'canvas'
    if (next === 'canvas') {
      canvasOpenerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      if (isCompactViewport) {
        localStorage.setItem(getSidebarPreferenceKey(true), 'true')
        setSidebarVisible(false)
      }
    }
    setView(next)
  }, [view, isCompactViewport])
  const closeCanvas = useCallback(() => {
    setView('thread')
    const opener = canvasOpenerRef.current
    canvasOpenerRef.current = null
    requestAnimationFrame(() => {
      if (opener?.isConnected) {
        opener.focus()
      } else {
        document.querySelector<HTMLButtonElement>('button[aria-label="Show Canvas"]')?.focus()
      }
    })
  }, [])
  const setSidebarPreference = useCallback((visible: boolean) => {
    localStorage.setItem(getSidebarPreferenceKey(isCompactViewport), String(!visible))
    setSidebarVisible(visible)
  }, [isCompactViewport])
  const expandSidebar = useCallback(() => {
    if (isCompactViewport) {
      setView('thread')
    }
    setSidebarPreference(true)
    requestAnimationFrame(() => collapseButtonRef.current?.focus())
  }, [isCompactViewport, setSidebarPreference])
  const collapseSidebar = useCallback(() => {
    setSidebarPreference(false)
    requestAnimationFrame(() => sidebarToggleRef.current?.focus())
  }, [setSidebarPreference])
  const dismissOverlay = useCallback(() => {
    if (view === 'canvas') {
      closeCanvas()
    } else {
      collapseSidebar()
    }
  }, [view, closeCanvas, collapseSidebar])
  useDialogFocus(isCompactViewport && sidebarVisible && view !== 'canvas', sidebarDialogRef, collapseSidebar, collapseButtonRef, undefined, { background: true, restoreFocus: false })

  return (
    <div
      className="ldl-harness-root"
      style={{ '--app-font-scale': MOCKUP_FONT_SCALE, '--chat-font-scale': MOCKUP_FONT_SCALE } as CSSProperties}
    >
      <div className="ldl-harness" {...{ inert: agentsOpen || isOverlayOpen ? '' : undefined }} aria-hidden={agentsOpen || isOverlayOpen}>
        <a href="./index.html" className="ldl-harness-link" aria-label="All mockups"><ArrowLeft size={13} /><span className="hidden sm:inline">Mockups</span></a>
        <span className="ldl-harness-label">Compact Jelico UI</span>
        <nav className="ldl-harness-tabs" aria-label="Mockup view">
          <button type="button" className={view === 'thread' ? 'active' : ''} aria-pressed={view === 'thread'} onClick={() => { if (isCompactViewport) setSidebarVisible(false); setView('thread'); setAgentsOpen(false) }}><Bot size={13} />Conversation</button>
          <button type="button" className={view === 'canvas' ? 'active' : ''} aria-pressed={view === 'canvas'} onClick={() => { if (view !== 'canvas') toggleCanvasView(); setAgentsOpen(false) }}><PanelRightOpen size={13} />Canvas</button>
          <button type="button" className={agentsOpen ? 'active' : ''} aria-haspopup="dialog" aria-expanded={agentsOpen} onClick={() => setAgentsOpen(true)}><Users size={13} />Agents & Teams</button>
        </nav>
        <button type="button" className="ldl-harness-theme" aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'} onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
          <span className="hidden md:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </div>
      <div className="ldl-app app-font-scale" {...{ inert: agentsOpen ? '' : undefined }} aria-hidden={agentsOpen}>
        {isOverlayOpen && <button type="button" className="ldl-overlay-backdrop" aria-label="Dismiss overlay" onClick={dismissOverlay} />}
        {!sidebarVisible && !(isCompactViewport && view === 'canvas') && (
          <button ref={sidebarToggleRef} type="button" onClick={expandSidebar} className="ldl-sidebar-toggle" aria-label="Expand sidebar" title="Expand sidebar">
            <PanelLeftOpen size={15} />
          </button>
        )}
        {sidebarVisible && <MockSidebar onOpenAgents={() => setAgentsOpen(true)} onCollapse={collapseSidebar} collapseButtonRef={collapseButtonRef} approvalState={approvalState} dialogRef={sidebarDialogRef} overlayOpen={isCompactViewport && sidebarVisible && view !== 'canvas'} />}
        <main className="relative flex min-w-0 flex-1 flex-col">
          <ThreadView canvasOpen={view === 'canvas'} onToggleCanvas={toggleCanvasView} onCloseCanvas={closeCanvas} onOpenAgents={() => setAgentsOpen(true)} sidebarVisible={sidebarVisible} approvalState={approvalState} setApprovalState={setApprovalState} overlayOpen={isCompactViewport && (sidebarVisible || view === 'canvas')} />
        </main>
      </div>
      {agentsOpen && <AgentSettings onClose={closeAgents} />}
    </div>
  )
}

