import { FileQuestion, FileText, FolderOpen, Globe } from 'lucide-react'
import {
  FILE_TYPE_TABLE,
  extensionForPath,
  kindForPath,
  mimeForExtension,
} from '../../../shared/fileTypes'
import type { OpenedFile } from '../../stores/viewer'
import { CodeViewer } from './CodeViewer'
import { MermaidViewer } from './MermaidViewer'

/**
 * Which surface the right panel should use for an opened file.
 *
 * - editor: Monaco editor (markdown, plain text and source code)
 * - html: sandboxed browser preview of HTML content or a URL
 * - pdf: browser surface (or a fallback card when there is no URL)
 * - url: sandboxed browser preview of an arbitrary URL
 * - svg: existing SVG viewer
 * - mermaid: existing Mermaid viewer
 * - image: simple image preview
 * - unsupported: no preview available
 */
export type FileSurface =
  | 'editor'
  | 'html'
  | 'pdf'
  | 'url'
  | 'svg'
  | 'mermaid'
  | 'image'
  | 'unsupported'

export interface FileRoute {
  surface: FileSurface
  /** Monaco language id for the editor surface. */
  language?: string
  /** URL for browser/image surfaces. */
  url?: string
}

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'ico', 'avif'])
const URL_PATTERN = /^(https?|data|blob|file):/i

function urlForFile(file: OpenedFile): string | undefined {
  if (file.url) return file.url
  return URL_PATTERN.test(file.path) ? file.path : undefined
}

function mimeForFile(file: OpenedFile): string {
  if (file.mime) return file.mime.toLowerCase()
  return mimeForExtension(extensionForPath(file.path))
}

/** Monaco language for a file, derived from the explicit language or its extension. */
export function languageForOpenedFile(file: OpenedFile): string {
  if (file.language) return file.language

  const extension = extensionForPath(file.path)
  const entry = FILE_TYPE_TABLE[extension]
  if (entry?.language) return entry.language.split('|')[0]
  if (entry?.kind === 'document') return 'markdown'
  return extension || 'text'
}

/**
 * Route an opened file to a viewing surface.
 *
 * The path extension (via kindForPath) wins; MIME type and URL are the
 * fallback for extensions the shared table does not know (pdf, images, ...).
 */
export function resolveFileRoute(file: OpenedFile): FileRoute {
  const kind = kindForPath(file.path)
  const mime = mimeForFile(file)
  const url = urlForFile(file)
  const extension = extensionForPath(file.path)

  switch (kind) {
    case 'html':
      return { surface: 'html', url }
    case 'svg':
      return { surface: 'svg', url }
    case 'mermaid':
      if (file.content !== undefined) return { surface: 'mermaid' }
      return url ? { surface: 'url', url } : { surface: 'mermaid' }
    case 'document':
    case 'code':
      // Markdown and plain text open in the Monaco editor, not the markdown preview.
      if (file.content !== undefined) {
        return { surface: 'editor', language: languageForOpenedFile(file) }
      }
      return url ? { surface: 'url', url } : { surface: 'unsupported' }
    case null:
      break
    default:
      break
  }

  // MIME / URL fallback for extensions outside the shared table.
  if (mime === 'application/pdf' || extension === 'pdf') {
    return { surface: 'pdf', url }
  }

  if (mime.startsWith('image/') || IMAGE_EXTENSIONS.has(extension)) {
    return url ? { surface: 'image', url } : { surface: 'unsupported' }
  }

  if (mime === 'text/html') {
    return { surface: 'html', url }
  }

  if (url) return { surface: 'url', url }

  if (
    mime.startsWith('text/') ||
    mime.includes('json') ||
    mime.includes('xml') ||
    mime.includes('javascript')
  ) {
    return { surface: 'editor', language: languageForOpenedFile(file) }
  }

  return { surface: 'unsupported' }
}

interface FileDispatcherProps {
  file: OpenedFile
}

/**
 * Routes an opened file to the right viewer in the Canvas panel.
 * Header chrome (title, path, close) lives in CanvasPanel.
 */
export function FileDispatcher({ file }: FileDispatcherProps) {
  const route = resolveFileRoute(file)

  switch (route.surface) {
    case 'editor':
      return (
        <CodeViewer
          code={file.content ?? ''}
          language={route.language ?? 'text'}
          title={file.title}
        />
      )
    case 'html':
      if (file.content === undefined && !route.url) {
        return <UnsupportedCard file={file} />
      }
      return <BrowserPreview title={file.title} html={file.content} url={route.url} />
    case 'pdf':
      if (route.url) {
        return <BrowserPreview title={file.title} url={route.url} />
      }
      return <PdfFallback file={file} />
    case 'url':
      return route.url ? <BrowserPreview title={file.title} url={route.url} /> : <UnsupportedCard file={file} />
    case 'svg':
      return <SvgPreview file={file} url={route.url} />
    case 'mermaid':
      if (file.content === undefined && !route.url) return <UnsupportedCard file={file} />
      return <MermaidViewer content={file.content ?? ''} title={file.title} />
    case 'image':
      return route.url ? <ImagePreview url={route.url} title={file.title} /> : <UnsupportedCard file={file} />
    default:
      return <UnsupportedCard file={file} />
  }
}

function htmlDocument(html: string): string {
  const trimmed = html.trim()
  if (/^<!doctype/i.test(trimmed) || /^<html/i.test(trimmed)) return html

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
${html}
</body>
</html>`
}

interface BrowserPreviewProps {
  title: string
  /** HTML source rendered via srcDoc. */
  html?: string
  /** URL loaded via src (wins when html is absent). */
  url?: string
}

/**
 * Minimal sandboxed browser surface. Never grants allow-same-origin, so
 * previewed pages cannot reach the app DOM.
 */
function BrowserPreview({ title, html, url }: BrowserPreviewProps) {
  const srcDoc = html !== undefined ? htmlDocument(html) : undefined

  return (
    <div className="h-full flex flex-col bg-bg-deep">
      {url && (
        <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-bg-surface flex-shrink-0">
          <Globe className="w-3.5 h-3.5 text-text-muted flex-shrink-0" />
          <span className="text-xs text-text-muted truncate">{url}</span>
        </div>
      )}
      <iframe
        srcDoc={srcDoc}
        src={srcDoc === undefined ? url : undefined}
        className="flex-1 w-full border-0 bg-white"
        sandbox="allow-scripts allow-forms allow-modals allow-popups allow-pointer-lock"
        title={title}
      />
    </div>
  )
}

function SvgPreview({ file, url }: { file: OpenedFile; url?: string }) {
  if (file.content !== undefined && file.content.length > 0) {
    return (
      <div className="h-full flex items-center justify-center p-4 bg-bg-deep overflow-auto">
        <div
          className="max-w-full max-h-full"
          dangerouslySetInnerHTML={{ __html: file.content }}
        />
      </div>
    )
  }

  return url ? <ImagePreview url={url} title={file.title} /> : <UnsupportedCard file={file} />
}

function ImagePreview({ url, title }: { url: string; title: string }) {
  return (
    <div className="h-full flex items-center justify-center p-6 bg-bg-deep overflow-auto">
      <img src={url} alt={title} className="max-w-full max-h-full object-contain" />
    </div>
  )
}

function PdfFallback({ file }: { file: OpenedFile }) {
  return (
    <div className="h-full flex items-center justify-center p-8 text-center">
      <div className="max-w-sm">
        <FileText className="w-10 h-10 text-text-faint mx-auto mb-3" />
        <h3 className="text-sm font-medium text-text-secondary mb-1">{file.title}</h3>
        <p className="text-xs text-text-muted break-all mb-3">{file.path}</p>
        <p className="text-xs text-text-muted mb-4">
          The embedded PDF viewer is a pending spike. Reveal the file on disk to open it
          with your system viewer.
        </p>
        <RevealButton path={file.path} />
      </div>
    </div>
  )
}

function UnsupportedCard({ file }: { file: OpenedFile }) {
  return (
    <div className="h-full flex items-center justify-center p-8 text-center">
      <div className="max-w-sm">
        <FileQuestion className="w-10 h-10 text-text-faint mx-auto mb-3" />
        <h3 className="text-sm font-medium text-text-secondary mb-1">{file.title}</h3>
        <p className="text-xs text-text-muted break-all mb-3">{file.path}</p>
        <p className="text-xs text-text-muted mb-4">
          No preview is available for this file type yet.
        </p>
        <RevealButton path={file.path} />
      </div>
    </div>
  )
}

function RevealButton({ path }: { path: string }) {
  const revealPath = typeof window !== 'undefined' ? window.jelico?.artifacts?.revealPath : undefined
  if (!revealPath || path.startsWith('data:')) return null

  return (
    <button
      onClick={() => {
        revealPath(path).catch((error: unknown) => {
          console.error('Failed to reveal file:', error)
        })
      }}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-text-secondary bg-bg-elevated hover:bg-bg-hover border border-border rounded transition-colors"
    >
      <FolderOpen className="w-3.5 h-3.5" />
      Reveal in folder
    </button>
  )
}
