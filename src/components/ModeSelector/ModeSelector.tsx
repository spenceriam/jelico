import { useEffect, useState, useRef } from 'react'
import { behaviorModes, normalizeBehaviorMode, type BehaviorMode } from '../../lib/modes'
import { useChatStore } from '../../stores/chat'

interface ModeSelectorProps {
  flatTop?: boolean
}

export function ModeSelector({ flatTop = false }: ModeSelectorProps) {
  const { mode, setMode, modeTransitioning, fullExecuteEnabled, setFullExecuteEnabled } = useChatStore()
  const behaviorMode = normalizeBehaviorMode(mode)
  const [animatingMode, setAnimatingMode] = useState<BehaviorMode | null>(null)
  const prevModeRef = useRef(behaviorMode)

  useEffect(() => {
    if (behaviorMode !== prevModeRef.current) {
      setAnimatingMode(behaviorMode)
      const timer = setTimeout(() => setAnimatingMode(null), 700)
      prevModeRef.current = behaviorMode
      return () => clearTimeout(timer)
    }
  }, [behaviorMode])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      if (document.querySelector('[aria-modal="true"]')) return

      const activeElement = document.activeElement
      if (activeElement && (
        activeElement.tagName === 'INPUT' ||
        activeElement.tagName === 'TEXTAREA' ||
        activeElement.tagName === 'SELECT' ||
        (activeElement as HTMLElement).isContentEditable ||
        (activeElement as HTMLElement).closest('button, a, [role="button"], [role="tab"], [role="menuitem"]')
      )) return

      const key = event.key.toLowerCase()
      if (key === 'x') {
        event.preventDefault()
        setFullExecuteEnabled(!fullExecuteEnabled)
        return
      }

      const modeByShortcut: Record<string, BehaviorMode> = {
        a: 'auto',
        p: 'plan',
        e: 'explore',
        r: 'review',
      }
      const nextMode = modeByShortcut[key]
      if (nextMode) {
        event.preventDefault()
        setMode(nextMode)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [fullExecuteEnabled, setFullExecuteEnabled, setMode])

  return (
    <div className="flex items-center justify-center w-full">
      <div className={`
        flex flex-wrap justify-center bg-bg-surface ${flatTop ? 'rounded-t-none rounded-b-lg' : 'rounded-lg'} overflow-hidden p-0 gap-0 transition-all duration-300
        ${modeTransitioning ? 'ring-2 ring-accent/50 ring-offset-2 ring-offset-bg-surface' : ''}
      `}>
        {Object.values(behaviorModes).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            disabled={modeTransitioning}
            aria-pressed={item.id === behaviorMode}
            className={`
              relative overflow-hidden px-3 py-2 text-sm font-medium
              ${flatTop ? 'first:rounded-bl-lg last:rounded-br-lg' : 'first:rounded-l-lg last:rounded-r-lg'}
              transition-all duration-200
              ${item.id === behaviorMode
                ? 'bg-accent-glow text-accent-bright shadow-sm ring-1 ring-inset ring-accent z-10'
                : 'text-text-muted border mode-chip-inactive hover:text-text-secondary'}
              ${modeTransitioning ? 'cursor-wait' : ''}
            `}
            title={`${item.description} (${item.shortcut})`}
          >
            {animatingMode === item.id && (
              <span className="pointer-events-none absolute inset-0 z-0 mode-selection-sweep" />
            )}
            <span className="relative z-10">{item.name}</span>
            <span className={`mode-shortcut-hint relative z-10 ml-1 text-[0.68em] ${item.id === behaviorMode ? 'text-text-secondary' : 'text-text-faint'}`}>
              {item.shortcut}
            </span>
          </button>
        ))}
      </div>
      {modeTransitioning && (
        <span className="ml-2 text-xs text-text-muted" role="status">
          Deciding mode...
        </span>
      )}
    </div>
  )
}
