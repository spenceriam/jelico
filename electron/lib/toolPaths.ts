import path from 'node:path'
import fs from 'node:fs/promises'
import { constants as fsConstants } from 'node:fs'

export const NO_FOLLOW_WRITE_FLAG = fsConstants.O_WRONLY | fsConstants.O_CREAT | fsConstants.O_TRUNC | (fsConstants.O_NOFOLLOW ?? 0)

export function isOutsidePath(base: string, candidate: string): boolean {
  const relative = path.relative(base, candidate)
  return relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)
}

/** Resolve symlinks in the base and nearest existing ancestor before containment. */
export async function resolveContainedPath(baseDirectory: string, inputPath: string): Promise<string> {
  const lexicalBase = path.resolve(baseDirectory)
  const lexicalCandidate = path.resolve(lexicalBase, inputPath || '.')
  if (isOutsidePath(lexicalBase, lexicalCandidate)) {
    throw new Error('Path must stay within the active workspace or sandbox')
  }

  const realBase = await fs.realpath(lexicalBase)
  const missingSegments: string[] = []
  let current = lexicalCandidate
  while (true) {
    try {
      const realAncestor = await fs.realpath(current)
      if (isOutsidePath(realBase, realAncestor)) {
        throw new Error('Path must stay within the active workspace or sandbox')
      }
      return path.join(realAncestor, ...missingSegments)
    } catch (error: any) {
      if (error?.code !== 'ENOENT') throw error
      try {
        const stats = await fs.lstat(current)
        if (stats.isSymbolicLink()) {
          throw new Error('Path must stay within the active workspace or sandbox')
        }
        throw new Error('Unable to resolve a contained path')
      } catch (lstatError: any) {
        if (lstatError?.code !== 'ENOENT') throw lstatError
      }
    }

    const parent = path.dirname(current)
    if (parent === current) {
      throw new Error('Unable to resolve a contained path')
    }
    missingSegments.unshift(path.basename(current))
    current = parent
  }
}

export async function resolveContainedWorkingDirectory(cwd: string | undefined, baseDirectory: string): Promise<string> {
  return resolveContainedPath(baseDirectory, cwd || '.')
}

export function assertContainedGlobPattern(pattern: string): void {
  const normalized = pattern.replace(/\\/g, '/').replace(/^!+/, '')
  if (
    path.isAbsolute(normalized) ||
    path.win32.isAbsolute(normalized) ||
    /^[a-zA-Z]:/.test(normalized) ||
    normalized.split('/').includes('..') ||
    /[{}\[\]()]/.test(normalized)
  ) {
    throw new Error('Glob patterns must stay within the active workspace or sandbox')
  }
}

export async function filterContainedPaths(rootDirectory: string, relativePaths: string[]): Promise<string[]> {
  const contained: string[] = []
  for (const relativePath of relativePaths) {
    try {
      await resolveContainedPath(rootDirectory, relativePath)
      contained.push(relativePath)
    } catch {
      // Skip paths that escape through expansion, traversal, or symlinks.
    }
  }
  return contained
}
