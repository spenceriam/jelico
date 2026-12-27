import path from 'node:path'
import fs from 'node:fs/promises'
import { resolveContainedPath } from './toolPaths'

export async function verifyWriteFileExecution(
  exec: { args: Record<string, unknown> },
  options: { workspacePath?: string; sandboxDir?: string }
): Promise<{ ok: boolean; reason?: string; target?: string }> {
  const pathArg = typeof exec.args.path === 'string' ? exec.args.path : null
  const contentArg = typeof exec.args.content === 'string' ? exec.args.content : null
  if (!pathArg || contentArg === null) {
    return { ok: false, reason: 'write_file tool arguments missing path/content.' }
  }

  let resolvedPath: string
  try {
    if (options.workspacePath) {
      resolvedPath = await resolveContainedPath(options.workspacePath, pathArg)
    } else if (options.sandboxDir) {
      const sanitizedPath = pathArg
        .replace(/^[a-zA-Z]:/, '')
        .replace(/^[/\\]+/, '')
        .replace(/\\/g, '/')
      resolvedPath = await resolveContainedPath(options.sandboxDir, sanitizedPath)
    } else {
      const normalizedInput = pathArg.replace(/\\/g, '/')
      resolvedPath = path.isAbsolute(normalizedInput)
        ? path.resolve(normalizedInput)
        : path.resolve(process.cwd(), normalizedInput)
    }
  } catch (error: any) {
    const scope = options.workspacePath ? 'workspace' : 'sandbox'
    return { ok: false, reason: `write_file escaped ${scope} bounds for path "${pathArg}".` }
  }

  let savedContent: string
  try {
    savedContent = await fs.readFile(resolvedPath, 'utf-8')
  } catch (error: any) {
    return { ok: false, reason: `Unable to read back written file "${resolvedPath}": ${error?.message || error}` }
  }

  if (savedContent !== contentArg) {
    return { ok: false, reason: `File content mismatch after write for "${resolvedPath}".`, target: resolvedPath }
  }
  return { ok: true, target: resolvedPath }
}
