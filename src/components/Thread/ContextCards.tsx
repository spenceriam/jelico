import { useId, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { CardShell } from './CardShell'

export type ContextKind = 'memory' | 'soul' | 'spec' | 'skill' | 'conversation' | 'knowledge'

export interface ContextChunk {
  id: string
  kind: ContextKind
  title: string
  text: string
  /** Human-readable origin, e.g. "Dairy Onboarding SOP.pdf", "workspace memory". */
  source: string
  meta?: string
}

export interface ContextCardsProps {
  chunks: ContextChunk[]
  total?: number
  defaultOpen?: boolean
}

const KIND_LABEL: Record<ContextKind, string> = {
  memory: 'Memory',
  soul: 'Soul',
  spec: 'Spec',
  skill: 'Skill',
  conversation: 'Project',
  knowledge: 'Knowledge',
}

/**
 * What the model had in front of it: retrieved chunks with their sources.
 * NOTE: the main process currently discards the context assembly per turn -
 * a persisted record is required before this card can show real data.
 */
export function ContextCards({ chunks, total, defaultOpen = true }: ContextCardsProps) {
  const [openId, setOpenId] = useState<string | null>(chunks[0]?.id ?? null)
  const idPrefix = useId()

  return (
    <CardShell
      icon={<span aria-hidden="true">&#8801;</span>}
      title="Context"
      badge={<span>{total ?? chunks.length} chunks</span>}
      collapsible
      defaultOpen={defaultOpen}
    >
      {chunks.map((chunk, index) => {
        const open = openId === chunk.id
        const bodyId = `${idPrefix}-chunk-${index}`
        return (
          <div key={chunk.id} className="tc-chunk">
            <button
              type="button"
              className="tc-chunk-head"
              onClick={() => setOpenId(open ? null : chunk.id)}
              aria-expanded={open}
              aria-controls={bodyId}
            >
              <span className="tc-chunk-kind">{KIND_LABEL[chunk.kind]}</span>
              <span className="tc-chunk-title">{chunk.title}</span>
              {chunk.meta && <span className="tc-chunk-meta">{chunk.meta}</span>}
              <span className="tc-chev" aria-hidden="true">{open ? <ChevronDown size={11} /> : <ChevronRight size={11} />}</span>
            </button>
            <div id={bodyId} aria-hidden={!open} className={`tc-chunk-body ${open ? 'tc-chunk-body-open' : ''}`}>
              <div className="tc-chunk-inner">
                <p className="tc-chunk-text">{chunk.text}</p>
                <span className="tc-chunk-source">{chunk.source}</span>
              </div>
            </div>
          </div>
        )
      })}
    </CardShell>
  )
}
