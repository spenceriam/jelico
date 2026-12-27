import test from 'node:test'
import assert from 'node:assert/strict'
import { AGENT_AVATAR_TYPES, agentAvatarTypeForId } from './agentAvatar'

test('agent avatar selection is stable and uses the documented free palette', () => {
  const ids = ['security-reviewer', 'design-critic', 'qa-engineer', 'docs-writer', 'maya-123']

  for (const id of ids) {
    const selected = agentAvatarTypeForId(id)
    assert.ok(AGENT_AVATAR_TYPES.includes(selected))
    assert.equal(agentAvatarTypeForId(id), selected)
  }

  assert.equal(new Set(ids.map(agentAvatarTypeForId)).size > 1, true)
})
