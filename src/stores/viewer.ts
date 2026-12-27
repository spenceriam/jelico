import { create } from 'zustand'

export type OpenedFileSource = 'attachment' | 'tool' | 'sandbox' | 'artifact'

export interface OpenedFile {
  id: string
  /** File path or display name. */
  path: string
  title: string
  /** Text content for editor-routed files. */
  content?: string
  /** Data or blob URL for browser-routed files (html, pdf, images). */
  url?: string
  mime?: string
  language?: string
  source: OpenedFileSource
  conversationId?: string
}

interface ViewerStore {
  openedFile: OpenedFile | null
  openFile: (file: OpenedFile) => void
  closeFile: () => void
}

/**
 * Transient "open this file" state for the right panel.
 * Separate from artifacts: an opened file is a view, not a saved output.
 */
export const useViewerStore = create<ViewerStore>((set) => ({
  openedFile: null,
  openFile: (file) => set({ openedFile: file }),
  closeFile: () => set({ openedFile: null }),
}))
