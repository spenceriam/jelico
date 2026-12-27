import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs/promises'
import os from 'node:os'
import { resolveContainedPath, resolveContainedWorkingDirectory, assertContainedGlobPattern, filterContainedPaths, NO_FOLLOW_WRITE_FLAG } from './toolPaths'

test('working directories resolve inside the workspace and distinguish permission scope', async () => {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'jelico-path-'))
  try {
    assert.equal(await resolveContainedWorkingDirectory(undefined, base), base)
    assert.equal(await resolveContainedWorkingDirectory('dist', base), path.join(base, 'dist'))
    assert.equal(await resolveContainedWorkingDirectory(path.join(base, 'src'), base), path.join(base, 'src'))
    assert.notEqual(
      await resolveContainedWorkingDirectory('dist', base),
      await resolveContainedWorkingDirectory('src', base)
    )
  } finally {
    await fs.rm(base, { recursive: true, force: true })
  }
})

test('workspace paths reject traversal and absolute escapes', async () => {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'jelico-path-'))
  try {
    await assert.rejects(resolveContainedPath(base, '../outside'), /must stay within/)
    await assert.rejects(resolveContainedPath(base, '/tmp/outside'), /must stay within/)
    await assert.rejects(resolveContainedWorkingDirectory('..', base), /must stay within/)
  } finally {
    await fs.rm(base, { recursive: true, force: true })
  }
})

test('glob patterns reject absolute paths and parent traversal', () => {
  assert.doesNotThrow(() => assertContainedGlobPattern('src/**/*.ts'))
  assert.doesNotThrow(() => assertContainedGlobPattern('..notes/*.ts'))
  assert.throws(() => assertContainedGlobPattern('!../outside/*.ts'), /must stay within/)
  assert.throws(() => assertContainedGlobPattern('!/etc/passwd'), /must stay within/)
  assert.throws(() => assertContainedGlobPattern('{..,src}/outside.txt'), /must stay within/)
  assert.throws(() => assertContainedGlobPattern('[.][.]/outside.txt'), /must stay within/)
  assert.throws(() => assertContainedGlobPattern('@(..)/outside.txt'), /must stay within/)
  assert.throws(() => assertContainedGlobPattern('C:foo/**'), /must stay within/)
  assert.throws(() => assertContainedGlobPattern('C:../outside'), /must stay within/)
  assert.throws(() => assertContainedGlobPattern('../outside/*.ts'), /must stay within/)
  assert.throws(() => assertContainedGlobPattern('/tmp/*.ts'), /must stay within/)
  assert.throws(() => assertContainedGlobPattern('..\\outside\\*.ts'), /must stay within/)
})

test('path filtering keeps valid in-root files and drops traversal', async () => {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'jelico-filter-'))
  try {
    await fs.writeFile(path.join(base, 'inside.txt'), 'inside')
    assert.deepEqual(
      await filterContainedPaths(base, ['inside.txt', '../outside.txt']),
      ['inside.txt']
    )
  } finally {
    await fs.rm(base, { recursive: true, force: true })
  }
})

test('no-follow write flags create and truncate normal files', async () => {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'jelico-write-'))
  try {
    const target = path.join(base, 'note.txt')
    await fs.writeFile(target, 'first', { flag: NO_FOLLOW_WRITE_FLAG })
    await fs.writeFile(target, 'x', { flag: NO_FOLLOW_WRITE_FLAG })
    assert.equal(await fs.readFile(target, 'utf-8'), 'x')
  } finally {
    await fs.rm(base, { recursive: true, force: true })
  }
})

test('symlinked ancestors cannot escape the workspace for new or existing targets', async () => {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'jelico-path-'))
  const outside = await fs.mkdtemp(path.join(os.tmpdir(), 'jelico-outside-'))
  try {
    await fs.symlink(outside, path.join(base, 'link'), 'dir')
    await assert.rejects(resolveContainedPath(base, 'link/new-file.txt'), /must stay within/)
    await assert.rejects(resolveContainedWorkingDirectory('link', base), /must stay within/)
    await fs.symlink(path.join(outside, 'missing.txt'), path.join(base, 'dangling.txt'))
    await assert.rejects(resolveContainedPath(base, 'dangling.txt'), /must stay within/)
    if (process.platform !== 'win32') {
      await fs.writeFile(path.join(outside, 'existing.txt'), 'original')
      await fs.symlink(path.join(outside, 'existing.txt'), path.join(base, 'existing-link.txt'))
      await assert.rejects(fs.writeFile(path.join(base, 'existing-link.txt'), 'changed', { flag: NO_FOLLOW_WRITE_FLAG }))
      assert.equal(await fs.readFile(path.join(outside, 'existing.txt'), 'utf-8'), 'original')
    }
  } finally {
    await fs.rm(base, { recursive: true, force: true })
    await fs.rm(outside, { recursive: true, force: true })
  }
})
