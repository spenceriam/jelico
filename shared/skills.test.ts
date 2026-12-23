import test from 'node:test'
import assert from 'node:assert/strict'
import { findRelevantSkills, getBuiltInSkillRecords, type SkillRecord } from './skills'

function createTestSkill(overrides: Partial<SkillRecord>): SkillRecord {
  return {
    id: 'custom:test-skill',
    source: 'custom',
    format: 'claude-code',
    name: 'Test Skill',
    description: 'Target a specific workflow',
    whenToUse: 'Use when the request matches the expected task',
    suggestedMode: 'execute',
    tags: [],
    instructions: 'Follow the expected workflow.',
    content: 'skill content',
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  }
}

test('findRelevantSkills does not match short tags inside unrelated words', () => {
  const skills = [
    createTestSkill({
      id: 'custom:short-tags',
      name: 'Short Tag Skill',
      description: 'Handle zebra quartz workflows',
      whenToUse: 'Activate only for literal ui or pr tags.',
      tags: ['ui', 'pr'],
    }),
  ]

  const matches = findRelevantSkills(skills, 'Improve guide prose.')

  assert.deepEqual(matches, [])
})

test('findRelevantSkills still matches tags on token boundaries', () => {
  const skill = createTestSkill({
    id: 'custom:review',
    name: 'PR Review Skill',
    description: 'Review pull requests carefully',
    whenToUse: 'Use when the user asks for pull request review help.',
    tags: ['pull request'],
  })

  const matches = findRelevantSkills([skill], 'Please review this pull request for regressions.')

  assert.deepEqual(matches, [skill])
})

test('built-in Interface Polish skill matches product UI and artifact design requests', () => {
  const skills = getBuiltInSkillRecords()
  const matches = findRelevantSkills(
    skills,
    'Polish this chat UI and make the HTML artifact feel less like generic AI slop.',
    1
  )

  assert.equal(matches[0]?.id, 'builtin:interface-polish')
  assert.equal(matches[0]?.name, 'Interface Polish')
  assert.equal(matches[0]?.source, 'builtin')
  assert.equal(matches[0]?.suggestedMode, 'execute')
  assert.match(matches[0]?.content || '', /## Instructions/)
  assert.match(matches[0]?.instructions || '', /Review the rendered result in a real browser/)
})

test('Interface Polish does not match unrelated implementation requests', () => {
  const skills = getBuiltInSkillRecords()
  const requests = [
    'Fix the SQLite migration rollback.',
    'Design a REST API schema.',
    'Write an HTML parser in Rust.',
    'Redesign the database schema.',
    'Polish this README.',
  ]

  for (const request of requests) {
    const matches = findRelevantSkills(skills, request, skills.length)

    assert.equal(
      matches.some((skill) => skill.id === 'builtin:interface-polish'),
      false,
      `Interface Polish should not match: ${request}`
    )
  }
})
