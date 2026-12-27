import { useEffect, useRef, type RefObject } from 'react'

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

const dialogStack: symbol[] = []
const dialogContainers = new Map<symbol, HTMLElement>()
const dialogLayers = new Map<symbol, { element: HTMLElement; previousZIndex: string }>()

function syncDialogLayers() {
  dialogStack.forEach((dialogId, index) => {
    const layer = dialogLayers.get(dialogId)
    if (layer) {
      layer.element.style.zIndex = String(100 + index)
    }
  })
}

export function isTopDialog(id: symbol): boolean {
  return dialogStack[dialogStack.length - 1] === id
}

/** Shared modal focus lifecycle for settings and permission dialogs. */
export function useDialogFocus(
  active: boolean,
  containerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  initialFocusRef?: RefObject<HTMLElement | null>,
  resetKey?: string | number,
  options?: { background?: boolean; restoreFocus?: boolean }
) {
  const onCloseRef = useRef(onClose)
  const dialogIdRef = useRef<symbol | null>(null)
  if (!dialogIdRef.current) {
    dialogIdRef.current = Symbol('dialog')
  }

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!active) return
    const container = containerRef.current
    if (!container) return

    const dialogId = dialogIdRef.current as symbol
    if (options?.background) {
      dialogStack.unshift(dialogId)
    } else {
      dialogStack.push(dialogId)
    }
    dialogContainers.set(dialogId, container)
    const parent = container.parentElement
    const layer = parent && window.getComputedStyle(parent).position === 'fixed' ? parent : container
    dialogLayers.set(dialogId, { element: layer, previousZIndex: layer.style.zIndex })
    syncDialogLayers()

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    const initial = initialFocusRef?.current ?? focusable[0] ?? container
    if (isTopDialog(dialogId) && !container.contains(document.activeElement)) {
      initial.focus()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (dialogStack[dialogStack.length - 1] !== dialogId) return

      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        event.stopImmediatePropagation()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return

      const items = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      if (items.length === 0) {
        event.preventDefault()
        container.focus()
        return
      }

      const first = items[0]
      const last = items[items.length - 1]
      const activeElement = document.activeElement
      if (activeElement === container) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      } else if (!container.contains(activeElement)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      } else if (event.shiftKey && activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const handleFocusIn = (event: FocusEvent) => {
      if (dialogStack[dialogStack.length - 1] !== dialogId) return
      const target = event.target
      if (target instanceof Node && !container.contains(target)) {
        const items = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
        ;(items[0] ?? container).focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('focusin', handleFocusIn)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('focusin', handleFocusIn)
      const index = dialogStack.lastIndexOf(dialogId)
      const wasTopDialog = index === dialogStack.length - 1
      if (index !== -1) dialogStack.splice(index, 1)
      dialogContainers.delete(dialogId)
      const layer = dialogLayers.get(dialogId)
      if (layer) {
        layer.element.style.zIndex = layer.previousZIndex
      }
      dialogLayers.delete(dialogId)
      syncDialogLayers()

      const activeElement = document.activeElement
      if (options?.background && container.isConnected && container.contains(activeElement)) return
      if (dialogStack.length > 0) {
        if (!wasTopDialog && activeElement !== document.body && !container.contains(activeElement)) return
        const topContainer = dialogContainers.get(dialogStack[dialogStack.length - 1])
        const topFocusable = topContainer?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
        if (previousFocus?.isConnected && topContainer?.contains(previousFocus)) {
          previousFocus.focus()
        } else {
          ;(topFocusable ?? topContainer)?.focus()
        }
      } else if (options?.restoreFocus !== false && (activeElement === document.body || container.contains(activeElement))) {
        requestAnimationFrame(() => {
          if (previousFocus?.isConnected && !previousFocus.closest('[inert]')) {
            previousFocus.focus()
            return
          }
          const preferredFallback = [
            'button[aria-label="Settings"]',
            'button[aria-label="Expand sidebar"]',
            'button[aria-label="Show Canvas"]',
            'button[aria-label="Agent settings"]',
          ].map((selector) => document.querySelector<HTMLElement>(selector)).find((element) => (
            element?.isConnected && !element.closest('[inert]') && element.getClientRects().length > 0
          ))
          const fallback = preferredFallback ?? Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).find((element) => (
            !container.contains(element) && !element.closest('[inert]') && element.getClientRects().length > 0
          ))
          fallback?.focus()
        })
      }
    }
  }, [active, containerRef, initialFocusRef, options?.background, options?.restoreFocus])

  useEffect(() => {
    if (!active || resetKey === undefined) return
    const dialogId = dialogIdRef.current
    const container = containerRef.current
    if (!dialogId || !container || !isTopDialog(dialogId)) return
    const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    const initial = initialFocusRef?.current ?? focusable[0] ?? container
    initial.focus()
  }, [active, containerRef, initialFocusRef, resetKey])

  return dialogIdRef.current
}
