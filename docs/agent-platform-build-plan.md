# Build Plan - from mockups to Jelico (Dec 20, 2026)

Source material: `mockups/beautifului-lab.html` (26 components in Jelico tokens), `mockups/thread-calm-v2.html`, `mockups/agent-team-settings.html`, `mockups/beautifului-review.html`, and `mockups/beautifului-registry/` (MIT TSX sources, 27/27).

Current baseline: `main` at v0.40.0. Electron main + React renderer, SQLite, Zustand stores, artifact canvas, permission system, sub-agent system.

## Progress (updated during the build)

- [x] Dependencies installed; `tsc --noEmit` clean; `npm run test:targeted` 144/144; `npm run bundle` green.
- [x] Phase 1 component foundation: `src/components/Thread/` - CardShell, ThinkingBlock, ToolChipGroup, ApprovalCard, TaskPlanCard, ContextCards, DiffCard, InlineApprovals + tokens-only CSS.
- [x] Tool chips integrated into `ToolCallDisplay.tsx` (grouped calls render through ToolChipGroup; grouping/hidden rules unchanged).
- [x] Thinking trace wired to real `reasoningContent` in the streaming view (`MessageList`).
- [x] Inline approvals: `conversationId` plumbed through the permission request; renderer request queue; ApprovalCard renders in-thread for the active conversation; modal remains fallback.
- [x] Shared file-type registry: `shared/fileTypes.ts`, consumed by artifact file naming, tooling inference, Canvas labels and ChatArea labels (behavior-preserving; `bash` label shim documented).
- [x] Document routing: viewer store (`src/stores/viewer.ts`), `FileDispatcher` + CanvasPanel routing (md/txt/code → editor, html/pdf/url → sandboxed preview, svg/mermaid/images), open-file actions for attachments and `read_file` results, path-based reveal IPC. Embedded PDF-without-URL viewer is the remaining spike.
- [~] Agent teams: profile/team data layer (JSON store + IPC + shared types), spawn-time role resolution (role prompt merged into the sub-agent system prompt, per-profile mode and model), and the Agents & Teams settings screen (orchestrator/council/swarm, council config, role roster). Council gate and swarm scheduler still to build.
- [x] Interface Polish: built-in design skill, focused relevance tests, and `docs/interface-polish.md` with an HTML artifact finish gate, rendered-review checklist, and source/license notes.
- [x] Libraries.dev pass: complete interactive mockup catalog plus selective Thinking Orb and specialist Bot Avatar integration; approval Border Beam was evaluated and rejected, while heavier effects and separately licensed models remain excluded.

---

## Starting point (verified before implementation)

This section records the original gaps that motivated the build plan. It is historical baseline context, not the current implementation status; see the completed-progress list above for the current state.

**Thread UI**
- Tool calls are persisted and rendered as pills inside `ToolCallDisplay.tsx`; todo panel (`TodoPanel.tsx`), sub-agent status line (`SubAgentStatusLine.tsx`), permission modal (`PermissionDialog.tsx`), clarification panel.
- No thinking trace, no grouped tool-chips, no in-thread approval card, no context cards, no diff card.

**Documents / artifacts**
- `ArtifactType` is a closed union `code | document | html | svg | mermaid` duplicated across `src/stores/artifacts.ts`, `electron/lib/tooling.ts`, `electron/ipc/ai.ts`, `artifactFiles.ts`, `ToolCallDisplay.tsx`, `ChatArea.tsx`.
- `CanvasPanel.tsx` switches on type: code -> Monaco, document -> always markdown, html -> sandboxed iframe, svg -> unsandboxed `dangerouslySetInnerHTML`, mermaid -> mermaid render.
- No PDF viewer, no plain-text mode, no generic "open this file" path from attachments or `read_file` results, no browser/preview component outside `HtmlViewer`, streaming preview unwired.

**Auth / credentials**
- Secrets in `electron/services/keychain.ts`: flat `keys.json` with `safeStorage` blobs; renderer can read them back via `window.jelico.keychain`.
- No OAuth, no MCP client, no token refresh. `githubBackup.ts` stores a static PAT.
- Permission model covers read/write/delete/execute/web/spawn only. No secure-input channel; no redaction of secrets from model-bound data.
- `clearAllLocalData()` leaves `keys.json` and the GitHub token behind.

---

## Phase 1 - Thread card system (UI foundation)

Goal: one card language in the thread, driven by real stores.

Build:
1. `src/components/Thread/` with `CardShell`, `ThinkingBlock`, `ToolChipGroup`, `ApprovalCard`, `TaskPlanCard`, `ContextCards`, `DiffCard`.
2. `ToolCallDisplay` emits grouped activity (read/search/write/command/image) with expandable results.
3. `ApprovalCard` renders the existing `permission:request` payload inline (keep the modal as fallback); render `preview`, which is already sent but unused.
4. `ThinkingBlock` shows a live "Thinking..." state while streaming; reasoning text only when the provider sends it (most do not today - keep the summary line honest).
5. Motion: max-height/opacity transitions (as in the lab), no `display` snapping.

Files: `src/components/Chat/Message.tsx`, `ToolCallDisplay.tsx`, `src/stores/{chat,agents,todos}.ts`, `src/components/Thread/*` (new), `src/styles/globals.css`.

Risk: low. No data model changes.

---

## Phase 2 - Document routing

Goal: attachments and file results open somewhere sensible.

Target routing:
- `md`, `txt`, source code -> right panel editor (Monaco)
- `pdf`, `html`, URL -> right panel browser/preview surface
- images -> lightbox (exists)

Build:
1. Single source of truth `src/lib/fileTypes.ts` (extension + MIME -> kind + viewer), consumed by renderer and main.
2. Extend `ArtifactType` handling with `text` and `pdf` in the shared registry (one place, all six current duplicates removed).
3. `FileDispatcher` used by `CanvasPanel` and by "open" actions.
4. `PdfViewer` spike: Chromium's built-in PDF viewer in an iframe with a blob URL vs. adding `pdfjs-dist`. Decide with a spike before committing to a dependency.
5. Extract `BrowserPreview` from `HtmlViewer` (sandboxed iframe, no `allow-same-origin`), reuse for HTML/PDF.
6. "Open" actions: message document attachments, `read_file` tool results, sandbox file tree (`window.jelico.sandbox.readFile` already exists).
7. IPC for binary reads (`artifacts.readBytes` returning bytes or a file URL) - `artifacts.ts` currently only has reveal/download/getFilePath.

Files: `src/stores/artifacts.ts`, `src/components/Canvas/*`, `electron/lib/tooling.ts`, `electron/ipc/{ai,artifacts}.ts`, `src/components/Chat/{Message,ChatInput}.tsx`.

Risk: medium (type-registry refactor touches many files; PDF spike uncertain).

---

## Phase 3 - Credentials and auth cards

Goal: connect a service from chat; the model never sees the secret.

Current gaps (from the auth audit): flat secret store, renderer-readable secrets, no OAuth broker, no secure-input channel, no credential broker for tools, no redaction, no lifecycle.

Build:
1. **Credential vault** (main process): `credentials` table + `safeStorage` blobs. Fields: `id, service, accountLabel, kind (api_key|oauth), accessTokenEnc, refreshTokenEnc, expiresAt, scopes, createdAt, lastUsedAt`. Write-only IPC; renderer sees status/metadata only.
2. **OAuth broker** (main): device flow first (GitHub native, no loopback needed), then loopback + PKCE (127.0.0.1 random port, state, `shell.openExternal`), token exchange, single-flight refresh, revoke.
3. **In-thread auth card**: main -> renderer request channel mirroring `permission:request`; states `requested | waiting | connected | denied | expired | failed`; Connect / Not now actions.
4. **Secure input card**: dedicated IPC that bypasses messages/tool results; masked field with reveal timer; never persisted in the transcript.
5. **Credential broker**: `useCredential(service)` in main returns an auth header or scoped fetch; tool allowlist; sub-agents (`subagents.ts`) gated the same way.
6. **Redaction boundary**: scrub secrets from tool results and errors before persistence/provider calls.
7. **Permission actions**: `connect`, `credential.use`, `refresh`, `revoke`.
8. **Settings -> Connections** page; disconnect vs. clear-all-data; backup policy for the vault (excluded by design).
9. Migrate provider API keys onto the vault with legacy IDs readable.

Risk: high - security-sensitive. Sequence: vault + broker + redaction before any UI card ships.

---

## Phase 4 - Agent teams and orchestration

Goal: main agent + role roster; orchestrator, council, swarm.

Build:
1. `agent_profiles` + `agent_teams` tables; roster settings (`mockups/agent-team-settings.html`).
2. Role prompt layer in `buildSubAgentSystemPrompt()`; per-profile model resolution at spawn.
3. Modes: `orchestrator` (lead plans, dispatches, reviews, reports once done), `council` (read-only reviewers score N/10, fresh round until lowest score >= target or max rounds, enforced finish gate), `swarm` (fan-out with concurrency cap, lead merges).
4. Team strip in the thread (lead row + nested worker rows); composer team chip.
5. Reuse `spawn_agent`/`continue_agent` (`subagents.ts`), `agents.ts` store, `SubAgentStatusLine`.

Risk: medium-high (runtime coordination), but independent of auth.

---

## Phase 5 - Shell and command center

Goal: the sidebar/layout work from the mockups.

- Sidebar: search, pinned, active-conversation card (context meter, provider chip), agents section, providers section, user footer. Widen from the hardcoded 256 (`Sidebar.tsx`, `App.tsx`).
- Move model/mode/context controls into the composer; slim the header.
- Right panel becomes the dispatcher (editor vs preview).
- Keep three panes - no new window surfaces.

---

## Recommended order

1. Phase 1 (thread cards) - visual payoff, no data risk.
2. Phase 2 (document routing) - unblocks daily usefulness.
3. Phase 4 (agent teams) - the differentiator; parallel to 3.
4. Phase 3 (credentials) - security-critical, needs a careful design review before implementation.
5. Phase 5 (shell) - continuous, folded in as components land.

## Sub-agent plan

- Parallel component builds in Phase 1 against `mockups/beautifului-registry/*` (one agent per component family, reviewed by lead).
- Phase 2: one agent per duplicate type map with the shared registry as the contract.
- Phase 4: one agent on roster storage + settings UI, one on council gate, one on swarm scheduler; lead integrates the runtime.
- Phase 3: research/review agents only - the vault and broker are written by the lead with review.

## Confidence

- Phase 1: high (~90%) - pure renderer, existing stores.
- Phase 2: medium-high (~75%) - PDF viewer spike is the only unknown.
- Phase 4: medium (~65%) - scheduling/merge logic is fiddly; the pieces exist.
- Phase 3: medium (~55%) - well understood now, but security review and lifecycle edge cases dominate.
- Phase 5: high (~85%) - mechanical once components exist.
