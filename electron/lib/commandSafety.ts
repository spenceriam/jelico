// Destructive commands always require an explicit approval decision.
const DESTRUCTIVE_PATTERNS = [
  /\brm\s+(-[rfivI]+\s+)*[^\s]/,
  /\brmdir\b/,
  /\bunlink\b/,
  /\bshred\b/,
  /\bgit\s+reset\s+--hard\b/,
  /\bgit\s+clean\s+(?=[^\n]*-[a-zA-Z]*f)/,
  /\bgit\s+clean\s+--force\b/,
  /\bgit\s+push\s+.*--force\b/,
  /\bgit\s+push\s+-f\b/,
  /\bgit\s+checkout\s+\.\s*$/,
  /\bgit\s+restore\s+\.\s*$/,
  /\bkill\s+-9\b/,
  /\bkillall\b/,
  /\bpkill\b/,
  /\bshutdown\b/,
  /\breboot\b/,
  /\bhalt\b/,
  /\bpoweroff\b/,
  />\s*\/dev\/(sd|hd|nvme)/,
  /\bdd\s+.*of=/,
  /\bmkfs\b/,
  /\bfdisk\b/,
  /\bDROP\s+(TABLE|DATABASE|INDEX)\b/i,
  /\bTRUNCATE\b/i,
  /\bDELETE\s+FROM\b.*WHERE\s*$/i,
  /\bnpm\s+uninstall\b/,
  /\byarn\s+remove\b/,
  /\bpip\s+uninstall\b/,
  /\bapt(-get)?\s+(remove|purge)\b/,
  /\bbrew\s+uninstall\b/,
  /\bchmod\s+777\b/,
  /\bchown\s+-R\b.*\//,
  /\bcurl\s+.*\|\s*(ba)?sh\b/,
  /\bwget\s+.*\|\s*(ba)?sh\b/,
]

// Auto-allow only single, read-only commands. Build tools, package runners,
// inline code runners, and command chaining/redirection always need approval.
const SAFE_PATTERNS = [
  /^git\s+status(?:\s|$)/,
  /^git\s+branch(?:\s+(--list|-l|-a|-r|-v|-vv|--show-current))?$/,
  /^git\s+tag(?:\s+(--list|-l))?$/,
  /^git\s+remote\s+(-v|get-url\s+\S+)$/,
  /^git\s+(ls-files|ls-tree)(?:\s|$)/,
  /^pwd$/,
  /^whoami$/,
  /^echo\s/,
  /^which(?:\s|$)/,
  /^type(?:\s|$)/,
  /^npm\s+(list|ls|info|view|search)(?:\s|$)/,
  /^yarn\s+(list|info|why)(?:\s|$)/,
  /^pip\s+(list|show|search)(?:\s|$)/,
  /^(node|npm|yarn|python|pip|git|cargo|go)\s+(--version|-v)$/,
]

export function classifyCommand(command: string): 'safe' | 'destructive' | 'unknown' {
  const trimmed = command.trim()
  for (const pattern of DESTRUCTIVE_PATTERNS) {
    if (pattern.test(trimmed)) return 'destructive'
  }

  if (/[\r\n;&|><`$%!]/.test(trimmed) || /\$\(|\$\{|\(/.test(trimmed)) {
    return 'unknown'
  }
  if (/^git\s+(?:log|diff|show)\b.*(?:--output|--ext-diff|--textconv)/.test(trimmed)) {
    return 'unknown'
  }

  for (const pattern of SAFE_PATTERNS) {
    if (pattern.test(trimmed)) return 'safe'
  }
  return 'unknown'
}

export function addSafePattern(pattern: RegExp) {
  SAFE_PATTERNS.push(pattern)
}

export function addDestructivePattern(pattern: RegExp) {
  DESTRUCTIVE_PATTERNS.push(pattern)
}
