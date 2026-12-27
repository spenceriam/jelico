import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { verifyWriteFileExecution } from './writeVerification'

test('write verification accepts matching workspace and sandbox writes', async () => {
  const workspace = await fs.mkdtemp(path.join(os.tmpdir(), 'jelico-verify-workspace-'))
  const sandbox = await fs.mkdtemp(path.join(os.tmpdir(), 'jelico-verify-sandbox-'))
  try {
    await fs.writeFile(path.join(workspace, 'note.txt'), 'workspace content')
    await fs.writeFile(path.join(sandbox, 'note.txt'), 'sandbox content')
    assert.equal(
      (await verifyWriteFileExecution({ args: { path: 'note.txt', content: 'workspace content' } }, { workspacePath: workspace })).ok,
      true
    )
    assert.equal(
      (await verifyWriteFileExecution({ args: { path: 'note.txt', content: 'sandbox content' } }, { sandboxDir: sandbox })).ok,
      true
    )
  } finally {
    await fs.rm(workspace, { recursive: true, force: true })
    await fs.rm(sandbox, { recursive: true, force: true })
  }
})

test('write verification rejects traversal and content mismatch', async () => {
  const workspace = await fs.mkdtemp(path.join(os.tmpdir(), 'jelico-verify-'))
  try {
    await fs.writeFile(path.join(workspace, 'note.txt'), 'actual')
    const traversal = await verifyWriteFileExecution(
      { args: { path: '../outside.txt', content: 'outside' } },
      { workspacePath: workspace }
    )
    assert.equal(traversal.ok, false)
    assert.match(traversal.reason ?? '', /escaped workspace bounds/)

    const sandboxTraversal = await verifyWriteFileExecution(
      { args: { path: '../outside.txt', content: 'outside' } },
      { sandboxDir: workspace }
    )
    assert.equal(sandboxTraversal.ok, false)
    assert.match(sandboxTraversal.reason ?? '', /escaped sandbox bounds/)

    const mismatch = await verifyWriteFileExecution(
      { args: { path: 'note.txt', content: 'expected' } },
      { workspacePath: workspace }
    )
    assert.equal(mismatch.ok, false)
    assert.match(mismatch.reason ?? '', /content mismatch/)
  } finally {
    await fs.rm(workspace, { recursive: true, force: true })
  }
})
