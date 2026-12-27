import { useState } from 'react'
import { Check, ChevronDown, ChevronRight } from 'lucide-react'
import { ActivityOrb } from '../StatusIndicators'

export type ThinkingStatus = 'thinking' | 'done'

export interface ThinkingBlockProps {
  status: ThinkingStatus
  /** Plain-language summary shown when settled, e.g. "Thought for 4 seconds". */
  summary?: string
  /** Reasoning text streamed by the provider. Many providers never send it. */
  text?: string
  defaultOpen?: boolean
}

/**
 * Disclosure row for the model's reasoning - not a chip, not an action.
 * Words fade in as they arrive; no terminal caret, ever.
 */
export function ThinkingBlock({ status, summary, text = '', defaultOpen = false }: ThinkingBlockProps) {
  const [open, setOpen] = useState(defaultOpen)
  const words = text.split(/(\s+)/).filter(Boolean)
  const hasBody = words.some((w) => !/^\s+$/.test(w))

  return (
    <div className={`tc-think ${status === 'thinking' ? 'tc-think-active' : ''}`}>
      <button
        type="button"
        className="tc-think-head"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        disabled={!hasBody}
      >
        {status === 'thinking' ? (
          <ActivityOrb state="breathing" />
        ) : (
          <span className="tc-think-check" aria-hidden="true"><Check size={10} strokeWidth={1.8} /></span>
        )}
        <span className="tc-think-label">
          {status === 'thinking' ? 'Thinking' : summary ?? 'Thought'}
        </span>
        {hasBody && (
          <span className="tc-think-chev" aria-hidden="true">
            {open ? <ChevronDown size={11} strokeWidth={1.6} /> : <ChevronRight size={11} strokeWidth={1.6} />}
          </span>
        )}
      </button>
      {hasBody && (
        <div className={`tc-think-body ${open ? 'tc-think-body-open' : ''}`}>
          <div className="tc-think-inner">
            {words.map((w, i) =>
              /^\s+$/.test(w) ? (
                <span key={i}> </span>
              ) : (
                <span key={i} className="tc-tw">{w}</span>
              )
            )}
          </div>
        </div>
      )}
    </div>
  )
}
