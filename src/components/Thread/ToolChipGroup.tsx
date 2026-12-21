import { useState, type ReactNode } from 'react'

export type ToolChipStatus = 'running' | 'done' | 'failed' | 'canceled'

export interface ToolChipItem {
  id: string
  /** Raw tool name, e.g. read_file, search_content, execute_command. */
  name: string
  /** Verb shown on the row, e.g. "Read", "Searched", "Ran". */
  label: string
  /** File, query or command the call acted on. */
  target?: string
  /** Expanded detail: matches, output, diff - built by the caller. */
  detail?: ReactNode
  status: ToolChipStatus
  durationMs?: number
}

export interface ToolChipDiff {
  file: string
  added: number
  removed: number
}

export interface ToolChipGroupProps {
  items: ToolChipItem[]
  diffs?: ToolChipDiff[]
  defaultOpen?: boolean
}

const STATUS_ICON: Record<ToolChipStatus, ReactNode> = {
  running: <span className="tc-chip-spinner" aria-label="Running" />,
  done: <span className="tc-chip-ok" aria-label="Done">&#10003;</span>,
  failed: <span className="tc-chip-fail" aria-label="Failed">&#9888;</span>,
  canceled: <span className="tc-chip-canceled" aria-label="Canceled">&#8212;</span>,
}

function formatDuration(ms?: number): string | null {
  if (ms == null) return null
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`
}

/**
 * The action side of the thread: every tool call as a compact row.
 * Thinking is a separate component - this never contains reasoning.
 */
export function ToolChipGroup({ items, diffs = [], defaultOpen = false }: ToolChipGroupProps) {
  const [open, setOpen] = useState(defaultOpen)
  const [openIds, setOpenIds] = useState<Set<string>>(new Set())

  const running = items.filter((i) => i.status === 'running').length
  const failed = items.filter((i) => i.status === 'failed').length

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className={`tc-tools ${open ? 'tc-tools-open' : ''}`}>
      <button type="button" className="tc-tools-head" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className="tc-chev">{open ? '\u25be' : '\u25b8'}</span>
        <span>{items.length} tool call{items.length === 1 ? '' : 's'}</span>
        {running > 0 && <span className="tc-tools-live">{running} running</span>}
        {failed > 0 && <span className="tc-tools-failed">{failed} failed</span>}
      </button>

      <div className="tc-tools-list">
        {items.map((item) => {
          const isOpen = openIds.has(item.id)
          const duration = formatDuration(item.durationMs)
          return (
            <div key={item.id} className={`tc-chip ${isOpen ? 'tc-chip-open' : ''}`}>
              <button type="button" className="tc-chip-row" onClick={() => toggleItem(item.id)} aria-expanded={isOpen}>
                <span className="tc-chip-status">{STATUS_ICON[item.status]}</span>
                <span className="tc-chip-label">{item.label}</span>
                {item.target && <span className="tc-chip-target tc-mono">{item.target}</span>}
                {duration && <span className="tc-chip-duration">{duration}</span>}
                {item.detail && <span className="tc-chev">{isOpen ? '\u25be' : '\u25b8'}</span>}
              </button>
              {item.detail && (
                <div className={`tc-chip-body ${isOpen ? 'tc-chip-body-open' : ''}`}>
                  <div className="tc-chip-inner">{item.detail}</div>
                </div>
              )}
            </div>
          )
        })}

        {diffs.length > 0 && (
          <div className="tc-diffchips">
            {diffs.map((d) => (
              <span key={d.file} className="tc-diffchip tc-mono">
                {d.file} <span className="tc-add">+{d.added}</span> <span className="tc-del">&minus;{d.removed}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
