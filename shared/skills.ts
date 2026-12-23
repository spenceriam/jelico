export type SkillMode = 'auto' | 'explore' | 'execute' | 'plan' | 'review'
export type SkillSource = 'builtin' | 'custom'
export type SkillFormat = 'claude-code'

export interface SkillDraft {
  name: string
  description: string
  whenToUse: string
  suggestedMode?: SkillMode
  tags: string[]
  instructions: string
}

export interface SkillRecord extends SkillDraft {
  id: string
  source: SkillSource
  format: SkillFormat
  content: string
  createdAt: number
  updatedAt: number
}

export interface LegacySkillInput {
  name: string
  description: string
  prompt: string
  mode?: SkillMode
}

const FRONTMATTER_BOUNDARY = '---'

const BUILT_IN_SKILL_DRAFTS: Array<{ id: string; draft: SkillDraft }> = [
  {
    id: 'builtin:review',
    draft: {
      name: 'Code Review',
      description: 'Review code for correctness, regressions, and meaningful quality issues.',
      whenToUse: 'Use when the user asks for a review, audit, bug hunt, or quality pass on code or a pull request.',
      suggestedMode: 'review',
      tags: ['review', 'audit', 'bugs', 'quality', 'pull request', 'regression'],
      instructions: `Focus on defects, risks, and missing validation before style notes.

Check for:
- Behavioral regressions and edge cases
- Incorrect assumptions and broken state handling
- Missing or weak tests
- Security or performance risks when they are material

Lead with findings ordered by severity. Keep the summary brief if you find issues.`,
    },
  },
  {
    id: 'builtin:explain',
    draft: {
      name: 'Explain Code',
      description: 'Explain code, architecture, or behavior clearly and concretely.',
      whenToUse: 'Use when the user wants to understand a file, function, flow, or subsystem.',
      suggestedMode: 'explore',
      tags: ['explain', 'understand', 'walkthrough', 'architecture', 'flow'],
      instructions: `Explain the code at the right level for the question.

Cover:
- What it does
- How the main pieces fit together
- Important control flow or data flow
- Non-obvious tradeoffs, invariants, or gotchas

Reference concrete files or functions when they matter.`,
    },
  },
  {
    id: 'builtin:fix',
    draft: {
      name: 'Fix Issue',
      description: 'Diagnose the root cause of a bug and implement the smallest correct fix.',
      whenToUse: 'Use when the user reports a bug, regression, broken behavior, or failing workflow.',
      suggestedMode: 'execute',
      tags: ['fix', 'bug', 'debug', 'issue', 'broken', 'regression'],
      instructions: `Work from symptoms to root cause before editing.

Preferred flow:
1. Reproduce or narrow the failure.
2. Identify the actual cause.
3. Implement the fix with minimal surface area.
4. Add or update validation when appropriate.

Preserve existing behavior outside the intended fix.`,
    },
  },
  {
    id: 'builtin:test',
    draft: {
      name: 'Write Tests',
      description: 'Add targeted tests that prove the intended behavior and guard regressions.',
      whenToUse: 'Use when the user asks for tests, coverage, or regression protection for existing or new behavior.',
      suggestedMode: 'execute',
      tags: ['test', 'tests', 'coverage', 'regression', 'unit', 'integration'],
      instructions: `Write tests that are specific and behavior-focused.

Favor:
- The smallest test set that covers the contract
- Edge cases and failure handling
- Clear assertions tied to the bug or feature

Avoid redundant snapshot-style coverage unless the project already relies on it.`,
    },
  },
  {
    id: 'builtin:docs',
    draft: {
      name: 'Write Documentation',
      description: 'Write or improve documentation with clear user-facing guidance.',
      whenToUse: 'Use when the user asks for docs, README updates, onboarding notes, or usage guidance.',
      suggestedMode: 'plan',
      tags: ['docs', 'documentation', 'readme', 'guide', 'instructions'],
      instructions: `Write concise documentation aimed at the right reader.

Include the information needed to:
- Understand the purpose
- Use the feature or workflow correctly
- Avoid common mistakes

Prefer plain language over implementation details unless the user asked for internals.`,
    },
  },
  {
    id: 'builtin:refactor',
    draft: {
      name: 'Refactor Code',
      description: 'Improve structure, readability, and maintainability without changing behavior.',
      whenToUse: 'Use when the user wants cleanup, simplification, reorganization, or a safer structure.',
      suggestedMode: 'execute',
      tags: ['refactor', 'cleanup', 'simplify', 'maintainability', 'readability'],
      instructions: `Refactor conservatively.

Goals:
- Reduce complexity
- Improve naming and structure
- Remove duplication
- Preserve external behavior

Call out meaningful tradeoffs if the refactor changes internal conventions.`,
    },
  },
  {
    id: 'builtin:optimize',
    draft: {
      name: 'Optimize Performance',
      description: 'Identify and improve meaningful performance bottlenecks.',
      whenToUse: 'Use when the user asks to optimize something slow, expensive, or resource-heavy.',
      suggestedMode: 'execute',
      tags: ['performance', 'optimize', 'slow', 'latency', 'memory', 'efficiency'],
      instructions: `Target real bottlenecks instead of speculative tuning.

Focus on:
- The dominant cost in the current flow
- Simpler algorithms or fewer expensive operations
- Memory churn or unnecessary repeated work

Preserve readability unless a measured tradeoff is justified.`,
    },
  },
  {
    id: 'builtin:interface-polish',
    draft: {
      name: 'Interface Polish',
      description: 'Design, review, and refine calm, truthful, accessible product interfaces and HTML artifacts.',
      whenToUse: 'Use when the user asks for UI or UX design, a visual redesign, interface polish, frontend implementation, an HTML artifact, or removal of generic AI design patterns.',
      suggestedMode: 'execute',
      tags: ['ui', 'ux', 'frontend', 'anti-slop', 'chat ui', 'ui design', 'ux design', 'interface design', 'interface polish', 'visual design', 'web design', 'frontend design', 'dashboard', 'landing page', 'html artifact', 'html page'],
      instructions: `Build working product interfaces, not mood boards or stacks of decorative cards. Preserve the product's identity, stack, and behavior. A redesign request permits visual changes, not unrelated runtime or data-model changes.

## Start with evidence
1. Read the relevant components, styles, design tokens, and existing interaction states before editing.
2. Identify the user's primary task, the information needed to complete it, and the states the UI must represent.
3. Inspect the running interface when feasible. Use real content and real application state rather than inventing a parallel demo.
4. Reuse established components and tokens. Keep the change scoped and explain any new primitive or token.

## Visual contract
- Preserve the existing brand, typography, spacing scale, radii, and theme system unless the user explicitly asks to change them. Do not add one-off values where a suitable token exists.
- Favor neutral surfaces with one restrained accent for selection, focus, status, and the primary action. Use flat stroke icons, never emoji as interface icons.
- Do not add gradients, glow, glass, decorative shadows, eyebrow labels, colored side stripes, or icon tiles as a substitute for hierarchy. Existing brand treatments may remain when they serve a real purpose.
- Use typography and spacing to establish hierarchy. Keep prose readable, labels concise, and metadata subordinate without becoming illegible.
- Choose width from content and task. Avoid equal-width card grids, repeated full-width cards, and card-after-card layouts. Use lists, rows, tables, or open sections for dense information.
- Use a card only for a genuinely discrete object or action. Do not nest cards or add another border around something that already has a container.
- Expose the current task and important status first. Put advanced detail, raw input/output, and secondary actions behind progressive disclosure.

## Truthful content and state
- Render only steps, timers, costs, statuses, metrics, approvals, and results that come from real state. Never imply that a tool ran, a request succeeded, or content was saved before it happened.
- Do not invent testimonials, usage numbers, product claims, sources, or demo activity. Label examples and unavailable capabilities honestly.
- Give data-driven views useful loading, empty, error, and populated states. Skeletons should resemble the incoming layout and should not flash for instant work.
- Preserve drafts and visible work through errors and refreshes. Error copy says what failed and how to recover; success is quiet when the result is already visible.
- Remove dead controls, placeholder links, duplicate labels, and unsupported claims. A control must perform its stated action or be clearly disabled with a reason.

## Chat and agent interfaces
- Keep streaming text in one stable container. Follow output only while the reader is at the bottom; offer a jump-to-latest action instead of pulling them back after they scroll up.
- Use a fixed-height status area and handle unfinished Markdown conservatively so streaming does not make the transcript jump. Do not add decorative cursors, pulsing dots, or several competing activity indicators.
- Show tool activity as compact rows or chips with a human summary, real status, and elapsed time when available. Fold arguments and results by default, group repetitive calls, redact secrets, and provide an in-place retry path for failures when supported.
- Summarize sub-agent work by default and reveal lanes or raw activity on demand. Do not make every worker compete with the orchestrator for attention.
- Approvals state the exact action, important inputs, risk, and reversibility before Approve or Deny. Never pre-select approval for a destructive action. Keep the resolved decision visible.
- Message actions appear after streaming, stay quiet until hover or focus, and do not shift the message layout.

## Interaction, accessibility, and motion
- Every control needs an accessible name, keyboard operation, logical tab order, and a visible focus indicator with sufficient contrast. Use native controls and labels before recreating them.
- Provide touch-friendly hit targets even when the visible icon is smaller. Do not communicate status by color alone.
- Menus, dialogs, and popovers must not be clipped by ancestors. Support Escape, outside dismissal where appropriate, focus containment for modal dialogs, and focus restoration on close.
- Keep component dimensions stable across state changes. Avoid hover movement, border-width changes, and late content that shifts neighboring controls.
- Motion should explain a state change, not decorate waiting. Prefer short transform or opacity transitions; never use transition: all or animate layout properties for routine feedback.
- High-frequency actions need little or no animation. Exits should be faster than entrances. Provide intentional reduced-motion behavior and never hide information behind animation.

## HTML artifacts
- Treat artifacts as product UI. Use a small local token block, responsive layouts, real interactions, and content appropriate to the request rather than a generic dashboard or landing-page template.
- Apply the same rules on cards, truthful state, accessibility, restrained color, and reduced motion inside the artifact. Include loading, empty, and error states when the artifact represents data.
- Do not fake backend behavior. If persistence, sending, authentication, or external data is unavailable, provide a local demonstration that is explicitly labeled or omit the claim.
- Verify that every visible control works and that long content, narrow widths, empty data, and failures remain usable.

## Review before completion
1. Run the relevant type checks and tests.
2. Review the rendered result in a real browser or the Electron shell, not only in source code or a static screenshot.
3. Exercise keyboard navigation, focus, narrow and wide layouts, long content, and the relevant loading, empty, error, and success states.
4. Check light and dark themes when supported, plus reduced motion and zoom or enlarged text.
5. Fix visual or interaction defects found during review, then summarize what changed and what was actually verified.`,
    },
  },
]

function cleanLineValue(value: string): string {
  return value.trim().replace(/^["']|["']$/g, '')
}

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ')
}

function splitKeywords(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9+#]+/i)
    .map((part) => part.trim())
    .filter((part) => part.length >= 2)
}

const INTENT_STOP_WORDS = new Set([
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'for',
  'from',
  'in',
  'into',
  'is',
  'it',
  'of',
  'on',
  'or',
  'that',
  'the',
  'this',
  'to',
  'using',
  'with',
])

function splitIntentKeywords(value: string): string[] {
  return splitKeywords(value).filter((part) => !INTENT_STOP_WORDS.has(part))
}

export function normalizeSkillTags(tags: string[]): string[] {
  return [...new Set(tags.map((tag) => normalizeText(tag).toLowerCase()).filter(Boolean))]
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function matchesSkillTag(request: string, tag: string): boolean {
  const escapedTag = escapeRegex(tag)
  const boundaryPattern = new RegExp(`(^|[^a-z0-9+#])${escapedTag}(?=$|[^a-z0-9+#])`, 'i')
  return boundaryPattern.test(request)
}

export function serializeSkillContent(draft: SkillDraft): string {
  const normalizedDraft: SkillDraft = {
    ...draft,
    name: normalizeText(draft.name),
    description: normalizeText(draft.description),
    whenToUse: normalizeText(draft.whenToUse),
    tags: normalizeSkillTags(draft.tags),
    instructions: draft.instructions.trim(),
  }

  const lines = [
    FRONTMATTER_BOUNDARY,
    `name: ${normalizedDraft.name}`,
    `description: ${normalizedDraft.description}`,
    `when_to_use: ${normalizedDraft.whenToUse}`,
  ]

  if (normalizedDraft.suggestedMode) {
    lines.push(`suggested_mode: ${normalizedDraft.suggestedMode}`)
  }

  lines.push('tags:')
  for (const tag of normalizedDraft.tags) {
    lines.push(`  - ${tag}`)
  }

  lines.push(
    FRONTMATTER_BOUNDARY,
    `# ${normalizedDraft.name}`,
    '',
    '## When to use',
    normalizedDraft.whenToUse,
    '',
    '## Instructions',
    normalizedDraft.instructions
  )

  return lines.join('\n').trim()
}

function parseFrontmatter(frontmatter: string): Record<string, string | string[]> {
  const result: Record<string, string | string[]> = {}
  let currentArrayKey: string | null = null

  for (const rawLine of frontmatter.split('\n')) {
    const line = rawLine.trimEnd()
    if (!line.trim()) continue

    const arrayMatch = line.match(/^\s*-\s+(.+)$/)
    if (arrayMatch && currentArrayKey) {
      const currentValue = result[currentArrayKey]
      const nextValues = Array.isArray(currentValue) ? currentValue : []
      nextValues.push(cleanLineValue(arrayMatch[1]))
      result[currentArrayKey] = nextValues
      continue
    }

    const separatorIndex = line.indexOf(':')
    if (separatorIndex === -1) continue

    const key = line.slice(0, separatorIndex).trim()
    const value = line.slice(separatorIndex + 1).trim()

    if (!value) {
      result[key] = []
      currentArrayKey = key
      continue
    }

    result[key] = cleanLineValue(value)
    currentArrayKey = null
  }

  return result
}

function extractInstructions(body: string): string {
  const instructionsMatch = body.match(/^## Instructions\s*([\s\S]*)$/im)
  if (instructionsMatch) {
    return instructionsMatch[1].trim()
  }

  return body.trim()
}

export function parseSkillContent(content: string): SkillDraft {
  const normalizedContent = content.trim()
  const frontmatterMatch = normalizedContent.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)

  if (!frontmatterMatch) {
    throw new Error('Skill content must use Claude Code style frontmatter.')
  }

  const [, frontmatter, body] = frontmatterMatch
  const parsed = parseFrontmatter(frontmatter)
  const name = String(parsed.name || '').trim()
  const description = String(parsed.description || '').trim()
  const whenToUse = String(parsed.when_to_use || '').trim()
  const suggestedMode = String(parsed.suggested_mode || '').trim() as SkillMode | ''
  const tags = Array.isArray(parsed.tags) ? parsed.tags : []
  const instructions = extractInstructions(body)

  if (!name || !description || !whenToUse || !instructions) {
    throw new Error('Skill content is missing required Claude Code skill metadata.')
  }

  return {
    name,
    description,
    whenToUse,
    suggestedMode: suggestedMode || undefined,
    tags: normalizeSkillTags(tags),
    instructions,
  }
}

export function createSkillRecord(
  id: string,
  source: SkillSource,
  draft: SkillDraft,
  createdAt: number,
  updatedAt: number
): SkillRecord {
  const normalizedDraft = parseSkillContent(serializeSkillContent(draft))

  return {
    id,
    source,
    format: 'claude-code',
    content: serializeSkillContent(normalizedDraft),
    createdAt,
    updatedAt,
    ...normalizedDraft,
  }
}

export function getBuiltInSkillRecords(): SkillRecord[] {
  return BUILT_IN_SKILL_DRAFTS.map(({ id, draft }) => createSkillRecord(id, 'builtin', draft, 0, 0))
}

export function createLegacySkillDraft(input: LegacySkillInput): SkillDraft {
  const tags = normalizeSkillTags([
    ...splitKeywords(input.name),
    ...splitKeywords(input.description),
    ...(input.mode ? [input.mode] : []),
  ])

  return {
    name: input.name,
    description: input.description,
    whenToUse: input.description,
    suggestedMode: input.mode,
    tags,
    instructions: input.prompt.trim(),
  }
}

function scoreIntentMatch(skill: SkillRecord, request: string): number {
  const normalizedRequest = normalizeText(request).toLowerCase()
  if (!normalizedRequest.trim()) return 0

  let score = 0

  for (const tag of skill.tags) {
    if (matchesSkillTag(normalizedRequest, tag)) {
      score += 4
    }
  }

  const metadataFields = [skill.name, skill.description, skill.whenToUse]
  for (const field of metadataFields) {
    const normalizedField = field.toLowerCase()
    if (!normalizedField) continue

    for (const token of splitIntentKeywords(normalizedRequest)) {
      if (normalizedField.includes(token)) {
        score += 1
      }
    }
  }

  const instructionPreview = skill.instructions.toLowerCase().slice(0, 300)
  for (const token of splitIntentKeywords(normalizedRequest)) {
    if (instructionPreview.includes(token)) {
      score += 0.4
    }
  }

  return score
}

export function findRelevantSkills(skills: SkillRecord[], request: string, limit: number = 3): SkillRecord[] {
  return skills
    .map((skill) => ({ skill, score: scoreIntentMatch(skill, request) }))
    .filter((entry) => entry.score >= 3)
    .sort((a, b) => b.score - a.score || a.skill.name.localeCompare(b.skill.name))
    .slice(0, limit)
    .map((entry) => entry.skill)
}
