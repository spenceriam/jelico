/**
 * Shared artifact and file type metadata.
 *
 * This is the single source of truth for:
 * - the ArtifactType union
 * - extension <-> artifact kind/language resolution
 * - display labels and MIME types
 *
 * It is imported by both the Electron main process and the React renderer,
 * so it must stay free of Node- or browser-specific APIs.
 */

export type ArtifactType = 'code' | 'document' | 'html' | 'svg' | 'mermaid'

export const ARTIFACT_TYPES: readonly ArtifactType[] = [
  'code',
  'document',
  'html',
  'svg',
  'mermaid',
]

export interface FileTypeEntry {
  /** Artifact kind this extension belongs to. */
  kind: ArtifactType
  /**
   * Language identifier(s) for this extension. The first value is the
   * canonical language; remaining `|`-separated values are accepted aliases.
   */
  language?: string
  /** Human-readable label used by the UI. */
  label: string
  /** MIME type for the extension. */
  mime: string
}

const DEFAULT_EXTENSION = 'txt'
const DEFAULT_MIME_TYPE = 'application/octet-stream'

/**
 * Extension -> file type metadata.
 *
 * Order is significant: for a bare artifact kind, the first entry of that kind
 * is treated as its default extension (code -> txt, document -> md, ...).
 */
export const FILE_TYPE_TABLE: Readonly<Record<string, FileTypeEntry>> = {
  html: { kind: 'html', label: 'HTML', mime: 'text/html' },
  htm: { kind: 'html', label: 'HTML', mime: 'text/html' },
  svg: { kind: 'svg', label: 'SVG', mime: 'image/svg+xml' },
  mmd: { kind: 'mermaid', label: 'Mermaid', mime: 'text/vnd.mermaid' },
  md: { kind: 'document', language: 'markdown|md', label: 'Markdown', mime: 'text/markdown' },
  markdown: { kind: 'document', label: 'Markdown', mime: 'text/markdown' },
  // First code entry: default extension for code artifacts without a language.
  txt: { kind: 'code', language: 'text|txt', label: 'Text', mime: 'text/plain' },
  js: { kind: 'code', language: 'javascript|js', label: 'JavaScript', mime: 'text/javascript' },
  ts: { kind: 'code', language: 'typescript|ts', label: 'TypeScript', mime: 'text/typescript' },
  tsx: { kind: 'code', language: 'tsx', label: 'TypeScript React', mime: 'text/typescript' },
  jsx: { kind: 'code', language: 'jsx', label: 'JavaScript React', mime: 'text/jsx' },
  py: { kind: 'code', language: 'python|py', label: 'Python', mime: 'text/x-python' },
  rs: { kind: 'code', language: 'rust|rs', label: 'Rust', mime: 'text/x-rust' },
  go: { kind: 'code', language: 'go', label: 'Go', mime: 'text/x-go' },
  java: { kind: 'code', language: 'java', label: 'Java', mime: 'text/x-java' },
  c: { kind: 'code', language: 'c', label: 'C', mime: 'text/x-c' },
  cpp: { kind: 'code', language: 'cpp|c++', label: 'C++', mime: 'text/x-c++' },
  cs: { kind: 'code', language: 'csharp|c#', label: 'C#', mime: 'text/x-csharp' },
  rb: { kind: 'code', language: 'ruby|rb', label: 'Ruby', mime: 'text/x-ruby' },
  php: { kind: 'code', language: 'php', label: 'PHP', mime: 'application/x-httpd-php' },
  swift: { kind: 'code', language: 'swift', label: 'Swift', mime: 'text/x-swift' },
  kt: { kind: 'code', language: 'kotlin|kt', label: 'Kotlin', mime: 'text/x-kotlin' },
  json: { kind: 'code', language: 'json', label: 'JSON', mime: 'application/json' },
  yaml: { kind: 'code', language: 'yaml|yml', label: 'YAML', mime: 'text/yaml' },
  xml: { kind: 'code', language: 'xml', label: 'XML', mime: 'text/xml' },
  css: { kind: 'code', language: 'css', label: 'CSS', mime: 'text/css' },
  scss: { kind: 'code', language: 'scss|sass', label: 'SCSS', mime: 'text/x-scss' },
  sql: { kind: 'code', language: 'sql', label: 'SQL', mime: 'text/x-sql' },
  sh: { kind: 'code', language: 'shell|bash|sh', label: 'Shell', mime: 'application/x-sh' },
  ps1: { kind: 'code', language: 'powershell|ps1', label: 'PowerShell', mime: 'application/x-powershell' },
}

const ARTIFACT_TYPE_LABELS: Readonly<Record<ArtifactType, string>> = {
  code: 'Code',
  document: 'Markdown',
  html: 'HTML',
  svg: 'SVG',
  mermaid: 'Mermaid',
}

/**
 * Legacy display overrides for language aliases that share an extension but
 * historically rendered a different label than the extension's canonical one.
 */
const LANGUAGE_LABEL_OVERRIDES: Readonly<Record<string, string>> = {
  bash: 'Bash',
}

function normalizeKind(value: string): string {
  return value.trim().toLowerCase().replace(/^\./, '')
}

function splitLanguageAliases(language: string): string[] {
  return language
    .split('|')
    .map((alias) => alias.trim().toLowerCase())
    .filter(Boolean)
}

/**
 * Extension (without the dot) for a path/name. Returns '' when there is none.
 */
export function extensionForPath(filePath: string): string {
  const base = filePath.split(/[\\/]/).pop() ?? ''
  const lastDot = base.lastIndexOf('.')
  if (lastDot === -1 || lastDot === base.length - 1) return ''
  return base.slice(lastDot + 1).toLowerCase()
}

/**
 * Artifact kind inferred from a file path, or null when the extension is
 * unknown.
 */
export function kindForPath(filePath: string): ArtifactType | null {
  const extension = extensionForPath(filePath)
  if (!extension) return null
  return FILE_TYPE_TABLE[extension]?.kind ?? null
}

/**
 * Preferred extension for a kind. Accepts an ArtifactType ('code', 'html', ...)
 * or a language name/alias ('typescript', 'ts', 'bash', ...).
 */
export function extensionForKind(kind: string): string {
  const normalized = normalizeKind(kind)
  if (!normalized) return DEFAULT_EXTENSION

  // Language aliases win over extension keys so aliases like `markdown`
  // resolve to their canonical extension (`md`).
  for (const [extension, entry] of Object.entries(FILE_TYPE_TABLE)) {
    if (entry.language && splitLanguageAliases(entry.language).includes(normalized)) {
      return extension
    }
  }

  if (FILE_TYPE_TABLE[normalized]) return normalized

  for (const [extension, entry] of Object.entries(FILE_TYPE_TABLE)) {
    if (entry.kind === normalized) return extension
  }

  return DEFAULT_EXTENSION
}

/**
 * Extension for a language name/alias only (no artifact-kind or extension-key
 * fallback). Returns null when the language is not in the table.
 */
export function extensionForLanguage(language: string | null | undefined): string | null {
  const normalized = normalizeKind(language ?? '')
  if (!normalized) return null

  for (const [extension, entry] of Object.entries(FILE_TYPE_TABLE)) {
    if (entry.language && splitLanguageAliases(entry.language).includes(normalized)) {
      return extension
    }
  }

  return null
}

/**
 * MIME type for an extension (with or without the leading dot).
 */
export function mimeForExtension(extension: string): string {
  const normalized = normalizeKind(extension)
  return FILE_TYPE_TABLE[normalized]?.mime ?? DEFAULT_MIME_TYPE
}

/**
 * Display label for a language name/alias (e.g. `js` -> `JavaScript`).
 * Unknown values fall back to uppercase, matching the historical renderer map.
 */
export function labelForLanguage(language: string): string {
  const normalized = normalizeKind(language)
  if (!normalized) return language.toUpperCase()

  const override = LANGUAGE_LABEL_OVERRIDES[normalized]
  if (override) return override

  for (const entry of Object.values(FILE_TYPE_TABLE)) {
    if (entry.language && splitLanguageAliases(entry.language).includes(normalized)) {
      return entry.label
    }
  }

  return language.toUpperCase()
}

/**
 * Display label for a kind: an ArtifactType, an extension, or a language
 * name/alias. Unknown values fall back to uppercase.
 */
export function labelForKind(kind: string): string {
  const normalized = normalizeKind(kind)
  const typeLabel = ARTIFACT_TYPE_LABELS[normalized as ArtifactType]
  if (typeLabel) return typeLabel

  return labelForLanguage(kind)
}

/**
 * Type guard for values coming from untyped sources (tool args, database rows).
 */
export function isArtifactTypeValue(value: unknown): value is ArtifactType {
  return typeof value === 'string' && (ARTIFACT_TYPES as readonly string[]).includes(value)
}
