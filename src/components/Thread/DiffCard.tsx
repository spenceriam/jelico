import { useId, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { CardShell } from './CardShell'

export interface DiffLine {
  kind: 'add' | 'del' | 'ctx'
  text: string
}

export interface DiffFile {
  path: string
  added: number
  removed: number
  lines: DiffLine[]
}

export interface DiffCardProps {
  files: DiffFile[]
  title?: string
  defaultOpenPath?: string
}

/**
 * File edits as one card: per-file rows with +/- counts that expand
 * into the actual diff lines. Data source: write_file results and
 * the existing getToolCallDiffPreview logic in ToolCallDisplay.
 */
export function DiffCard({ files, title, defaultOpenPath }: DiffCardProps) {
  const [openPath, setOpenPath] = useState<string | null>(defaultOpenPath ?? null)
  const idPrefix = useId()
  const totalAdded = files.reduce((n, f) => n + f.added, 0)
  const totalRemoved = files.reduce((n, f) => n + f.removed, 0)

  return (
    <CardShell
      icon={<span aria-hidden="true">&#9998;</span>}
      title={title ?? `${files.length} file${files.length === 1 ? '' : 's'} changed`}
      badge={
        <span>
          <span className="tc-add">+{totalAdded}</span> <span className="tc-del">&minus;{totalRemoved}</span>
        </span>
      }
    >
      <div className="tc-diff-files">
        {files.map((file, index) => {
          const open = openPath === file.path
          return (
            <div key={file.path} className="tc-diff-file">
              <button
                type="button"
                className="tc-diff-file-head"
                onClick={() => setOpenPath(open ? null : file.path)}
                aria-expanded={open}
                aria-controls={`${idPrefix}-diff-lines-${index}`}
              >
                <span className="tc-diff-file-name tc-mono">{file.path}</span>
                <span className="tc-add">+{file.added}</span>
                <span className="tc-del">&minus;{file.removed}</span>
                <span className="tc-chev" aria-hidden="true">{open ? <ChevronDown size={11} /> : <ChevronRight size={11} />}</span>
              </button>
              <div id={`${idPrefix}-diff-lines-${index}`} aria-hidden={!open} className={`tc-diff-lines ${open ? 'tc-diff-lines-open' : ''}`}>
                <div className="tc-diff-lines-inner">
                  {file.lines.map((line, i) => (
                    <div key={i} className={`tc-dl tc-dl-${line.kind}`}>{line.text}</div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </CardShell>
  )
}
