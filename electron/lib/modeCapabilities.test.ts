import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MODE_CAPABILITY_MATRIX,
  assertCapabilityMatrix,
  canSubAgentMutate,
  constrainSubAgentModeToCapabilities,
  getModeCapabilities,
} from './modeCapabilities'

test('capability matrix declares all required modes', () => {
  assert.doesNotThrow(() => assertCapabilityMatrix())
  const modes = Object.keys(MODE_CAPABILITY_MATRIX).sort()
  assert.deepEqual(modes, ['auto', 'execute', 'explore', 'plan', 'pr-review', 'review', 'security-review'])
})

test('sub-agent mutation permissions match capability matrix policy', () => {
  const expectedMutableModes = new Set(['auto', 'execute', 'review', 'pr-review'])
  const modes = Object.keys(MODE_CAPABILITY_MATRIX) as Array<keyof typeof MODE_CAPABILITY_MATRIX>
  for (const mode of modes) {
    const shouldMutate = expectedMutableModes.has(mode)
    assert.equal(
      canSubAgentMutate(mode),
      shouldMutate,
      `unexpected sub-agent mutation policy for mode ${mode}`
    )

    const caps = getModeCapabilities(mode)
    assert.equal(caps.subAgent.canWriteFiles, shouldMutate)
    assert.equal(caps.subAgent.canExecuteCommands, shouldMutate)
  }
})

test('sub-agent modes cannot exceed parent mutation capabilities', () => {
  const readOnlyParent = getModeCapabilities('plan').main
  const mutableParent = getModeCapabilities('auto').main
  assert.equal(constrainSubAgentModeToCapabilities('auto', readOnlyParent), 'explore')
  assert.equal(constrainSubAgentModeToCapabilities('execute', readOnlyParent), 'explore')
  assert.equal(constrainSubAgentModeToCapabilities('explore', readOnlyParent), 'explore')
  assert.equal(constrainSubAgentModeToCapabilities('auto', mutableParent), 'auto')
})

test('unknown modes fail closed to explore capabilities', () => {
  const fallback = getModeCapabilities('unexpected-mode' as any)
  const exploreCaps = getModeCapabilities('explore')
  assert.deepEqual(fallback, exploreCaps)
})
