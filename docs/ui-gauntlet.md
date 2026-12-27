# Jelico UI Gauntlet

## Goal

Build a calm, simple, information-dense Jelico desktop interface with its own branding and behavior, without generic AI dashboard decoration or regressions to original navigation.

## Reference bar

- Copilot and Codex: project-oriented agent workflows, integrated prompt behavior, parallel work and review.
- PandaCode: slim approvals, open turn/tool disclosures, subtle surfaces and compact controls.
- T3 Code: tight message rows, integrated composer, compact approvals, restrained motion and practical right panels.
- Jelico `main`: existing mode rail, Full Execute placement, sidebar and Canvas behavior, provider/model controls and runtime contracts.

The reference is a quality bar, not a request to copy another product's branding or invent exact metrics.

## Method

Matt Shumer's build, blind-critic, repeat loop, adapted for UI:

1. Preserve the current best implementation and a rendered screenshot.
2. Ask independent visual, interaction/accessibility, and implementation critics to inspect the result and reference bar.
3. Use a separate judge to distinguish blockers from taste and reject changes that make the result worse.
4. Apply the smallest coherent corrections, rerun tests and browser checks, and repeat with fresh critics.

All critics and judges use `ollama-cloud/deepseek-v4.1-flash:1214#high`. The lead builder remains responsible for edits and may reject suggestions that regress the original product or user intent.

## Round 1

Scores: visual 64, interaction 55, implementation 78. Judge synthesis: 62/100, not ready.

Main findings:

- Approval emphasis and simultaneous Thinking/approval/running states were too loud and contradictory.
- Duplicate sidebar controls and an activity gallery made pane behavior confusing.
- Composer had a second mode control, focus-stealing clicks and crowded helper content.
- Narrow layouts overflowed, focus contrast was weak, collapsed disclosures remained exposed to assistive technology, and approval resolution dropped focus.
- Preview interactions could mutate production preferences, runtime UUIDs made avatars unstable, and theme listeners accumulated.

## Round 2 corrections

- Isolated preview state under `jelico:mockup:*`; production theme, chat mode and sidebar preferences are untouched by preview controls.
- Restored the original mode rail, removed the duplicate composer dropdown and long helper sentence, and kept interactive clicks from stealing focus.
- Replaced the activity gallery with a normal document Canvas and used distinct sidebar/Canvas controls.
- Made approvals static and compact, removed `border-beam`, announced resolution and moved focus to the resolved status.
- Suppressed activity while approval is pending and removed active orbs from idle/waiting sub-agents.
- Added hidden disclosure semantics, visible focus outlines, measured text-contrast tokens, dialog focus management, and narrow Canvas overlays.
- Carried stable `profileId` through spawn-time role resolution, IPC, agent store and avatar rendering.
- Made theme-system listener registration idempotent and removed broken archived PNG references.

Validation before judging: 113/113 targeted tests, TypeScript, production bundle, and a fresh browser load with no console errors.

## Round 2

Scores: visual 86, interaction 66, implementation 78. The visual critic confirmed the UI no longer looked like generic AI slop, but the other critics still found meaningful behavior gaps.

Additional corrections:

- Replaced preview store access with store-free presentational messages and tool rows.
- Made approval state consistent across sidebar, thread and Canvas; denied work never appears to run.
- Fixed Canvas overlay thresholds, modal semantics, focus continuity and queued-request focus reset.
- Added disclosure ARIA/visibility semantics throughout thread cards and single tool results.
- Corrected A/P/E/R/X shortcut behavior, repeat handling and Command Palette Full Execute.
- Raised approval text size, aligned thread columns and attached the mode rail to the composer.
- Darkened light-theme accent/warning tokens and removed unsupported Tailwind alpha classes.
- Added narrow header/harness behavior, whole-preview modal backdrop and minimum hit targets.

## Round 3

Scores: visual 88, interaction 84, implementation 80. The primary dark flow was judged coherent and trustworthy, but further lifecycle defects remained.

Corrections:

- Added a real modal stack so only the top dialog handles Escape and Tab.
- Added grouped-chip waiting states and prioritized approval/clarification over streaming in the production sidebar.
- Made inline resolved approvals persistent with focus on the resolved status.
- Added unique disclosure IDs and complete expanded-state semantics across thread components.
- Preserved preferred Canvas width across overlay thresholds and added overlay dialog behavior.
- Fixed light-theme status inks, mode-hint contrast, mobile overlay exclusivity and inert background content.
- Loaded production webfonts and restarted the preview server to eliminate stale CSS.

## Round 4

Scores: visual 89, interaction 82, implementation 82. The visual result was very close to the bar, but approval truth and nested lifecycle behavior still needed work.

Corrections:

- Scoped resolved approvals by conversation, prevented duplicate responses, and committed resolution only after main-process acceptance.
- Restored focus to the remaining top dialog and registered provider setup, skill editing, command palette, clarification, and image/artifact previews with the modal stack.
- Preserved saved Canvas width on narrow startup and derived overlay width from that preference.
- Added sidebar-priority regression coverage, waiting-first ordering and tool-call-specific permission IDs.
- Made the 900px preview breakpoint reactive and blocked shortcuts behind overlays.
- Aligned sibling row origins, added bottom composer spacing, limited mono styling to command text, and made completion glyphs consistent.

## Round 5

Scores: visual 91 (pass), interaction 85, implementation 84. The visual result met the confidence bar; remaining issues were async and lifecycle correctness.

Final corrections:

- Kept approval cards mounted through pending-to-resolved transitions and committed resolution only after confirmed acceptance.
- Prevented duplicate in-flight responses, returned real IPC failures, scoped one-off versus session grants, and added dialog error handling.
- Made Canvas overlay mode responsive to viewport changes and guarded backdrop window dragging.
- Removed legacy Escape handlers, gated command-palette navigation to the top dialog, and registered remaining overlays.
- Added TransferDialog and compact Canvas dialog behavior, inert Agents & Teams background, accessible selected states, and full-row compact composer notes.

## Round 6

Scores: interaction 86, implementation 82. The browser critic confirmed truthful approvals, isolated preview state, nested modal behavior, responsive contrast, and reduced-motion handling. Remaining defects concerned permission reuse and compact overlay details.

Corrections:

- Passed conversation IDs through every tool-permission lookup and matched `execute_script` grants to the same action key used during checks.
- Made session and workspace response scopes explicit, removed stale requests, refreshed pending requests after failures, and kept local persistence failures from wedging the queue.
- Cleared submitted approval snapshots on conversation switches and failures, awaited legacy grants, and blocked Command Palette behind active modals.
- Fixed compact sidebar defaults and control overlap, added overlay backdrop dismissal, contained lead-mode buttons, and completed compact dialog ARIA/inert behavior.
- Restored both tagged `0.41.0` changelog files unchanged; no release bump or release-note rewrite is included in this work.

## Round 7

Scores: interaction 86, implementation 84. The remaining findings were breakpoint-specific preview persistence, focus restoration, permission scope escalation, and modal lifecycle alignment.

Corrections:

- Split preview sidebar preferences into desktop and compact keys, restored Canvas focus to its opener for every close path, and restored nested-dialog focus to the actual trigger.
- Blocked project persistence without a workspace, hid project scope in sandbox, replaced wildcard project grants with exact full-action grants, and removed the legacy broad database fallback.
- Made session grants app-session scoped, derived grant metadata from the trusted main-process request, and used one canonical full-command action builder for checks and requests.
- Preserved approval FIFO during refreshes, keyed modal responses to the rendered request, reset modal state per request, and restored permission previews.
- Added focus containment and registered decision prompts with the shared modal stack; raised clarification above Canvas and aligned thumbnail registration with rendered state.
- Added five permission regression tests covering sandbox persistence, exact workspace grants, session scope, FIFO refresh, and stale responses.

## Round 8

Scores: interaction 92 (pass), implementation 82. Interaction confirmed breakpoint persistence, approval truth, preview isolation, responsive layout, contrast, nested focus containment, and reduced motion. Implementation found two legacy escalation paths and a modal-layer ordering issue.

Corrections:

- Made `execute_script` approval strictly per request in the main process, renderer, and both approval surfaces; remembered script grants are never honored.
- Limited persistent auto-approval to exact rows in the current workspace, ignored legacy wildcard/workspace-less rows, and rejected broad or script rules at the IPC boundary.
- Removed no-workspace session fallback from workspace checks and preserved the oldest request during startup hydration races.
- Synchronized visual z-index with shared modal-stack order, including cleanup and nested restoration.
- Fixed harness Canvas opener tracking, disconnected-opener fallback, reduced-motion transitions, and preview status wording.
- Added script-scope and startup-race regression coverage.

## Round 9

Scores: interaction 87, implementation 82. Critics identified pre-existing execution bypasses plus resize-only modal promotion and unsafe inline SVG rendering.

Corrections:

- Clamped sub-agent modes to parent capabilities and added approval checks for mutating spawns, sub-agent writes, and sub-agent commands.
- Replaced unrestricted Node script execution with a restricted synchronous VM, full-source approval, no remembered grants, and execute-capable mode gating.
- Removed code/package runners from safe-command auto-approval and rejected compound commands, redirection, and subshells.
- Added background-modal insertion for responsive Canvas/sidebar promotion, preserved stack position during request resets, and stopped breakpoint-driven focus theft.
- Moved SVG previews into scriptless sandboxed frames and limited approval rendering to the queue head in every chat state.
- Added command-safety, parent-capability, restricted-runtime, VM-escape, timeout, and async-rejection regression coverage.

## Round 10

Scores: interaction 80, implementation 40. The critics demonstrated that a same-process VM could not provide a trustworthy security boundary and found adjacent command/cwd and resize-event defects.

Corrections:

- Removed `execute_script` and the restricted-VM experiment instead of shipping a sandbox with host-realm and getter escape paths.
- Limited Git auto-approval to explicit read-only forms and blocked mutation, fetch, file-output, external-diff, and textconv forms.
- Resolved command working directories inside the active workspace/sandbox and included them in approval previews and exact grant keys for main and sub-agents.
- Added sub-agent workspace containment, runtime capability rechecks after mode changes, agent cancellation on read-only transitions, and strict permission/scope response validation.
- Enforced deny precedence and made tool call sites accept only explicit allow values.
- Made Escape consume only the top dialog event, preserved foreground focus during background cleanup, deferred responsive focus restoration, and synchronized automatic compact-sidebar preferences.
- Added Git-safety and contained-path regression tests and a restrictive SVG CSP.

## Round 11

Scores: interaction 86, implementation 68. The remaining findings were a wrong sandbox helper, execution-bearing safe commands, symlink containment, approval-time races, non-HTTP preview windows, and Canvas focus restoration.

Corrections:

- Used the per-conversation sandbox helper and added realpath-based nearest-ancestor containment for writes and working directories.
- Removed `rg` and Git log/diff/show from auto-allow, covering `--pre`, external-diff, textconv, and file-output risks.
- Cancelled all non-dismissed agents on read-only transitions and rechecked capability/status after permission waits and before continuation.
- Made Full Execute bypass prompts only, preserving deny evaluation and runtime capability checks.
- Replaced blob preview windows with a dedicated sandboxed, no-preload BrowserWindow and denied other non-HTTP window creation.
- Removed premature Canvas focus, preserved current controls across responsive transitions, and disabled avatar-canvas transitions under reduced motion.
- Added symlink, Git-execution, and fail-closed capability tests; 135/135 tests pass.

## Round 12

Scores: interaction 82, implementation 78. The remaining high-severity findings were `git ls-remote --upload-pack` and dangling-symlink writes; interaction found one owner/fallback focus race and a backdrop pointer-focus issue.

Corrections:

- Limited Git `ls-*` approval to `ls-files` and `ls-tree`, rejecting upload-pack and all other remote helpers.
- Rejected dangling symlink components with `lstat` and used `O_NOFOLLOW` for final writes.
- Restricted main, context-menu, update, and preview navigation to HTTP(S), with preview navigation denial.
- Applied realpath containment to read roots and rejected absolute/traversing glob patterns in main and sub-agents.
- Made cancellation sticky across stream completion and retries, and required running status immediately before mutations.
- Redirected read-only artifact persistence to sandbox storage and scoped sandbox session grants to their conversation.
- Made mockup close handlers the sole owner of Canvas/sidebar opener restoration and limited backdrop blur prevention to the backdrop itself.

## Round 13

Implementation score: 58. The critic caught a numeric open-flag regression and symlinked content-search results; interaction review is recorded in the next round summary.

Corrections:

- Used `O_WRONLY | O_CREAT | O_TRUNC | O_NOFOLLOW` for final writes and added real create/truncate filesystem tests.
- Disabled glob symlink following and skipped symlinks in the fallback content scanner with regression coverage.
- Validated Help repository URLs and aligned sub-agent write grant keys with main-agent relative paths.
- Removed path-bearing shell reads from auto-approval and corrected `..name` and negated-glob edge cases.

## Round 14

Implementation score: 79. The remaining high-severity issue was glob expansion synthesizing parent paths; medium findings covered sub-agent Full Execute parity and result preservation.

Corrections:

- Rejected brace, bracket, parenthesis, extglob, and post-negation absolute patterns, then revalidated every returned path before search or reading.
- Passed the parent’s live prompt-bypass callback to sub-agents while retaining deny and capability checks.
- Unified sandbox real-base handling and replaced remaining lexical `startsWith('..')` checks with shared semantics.
- Canonicalized spawn grant keys by mode and limited cancellation to pending/running/waiting agents so completed results survive.
- Added outside-brace, no-follow-write, and nonzero-search symlink regressions; 139/139 tests pass.

Interaction score: 87. Canvas close and Settings pointer behavior passed; sidebar preference changes could still drop focus during breakpoint transitions. The follow-up makes media/preference updates atomic and restores focus only when the focused control actually unmounts.

## Round 15

Implementation score: 64. The critic found a post-write verification variable regression and ripgrep result paths that still needed filtering. Interaction scored 88 after atomic sidebar preference updates, with container-focused reverse Tab and compact Canvas/sidebar flash remaining.

Corrections:

- Extracted write verification into a pure helper with direct success, mismatch, traversal, and sandbox tests.
- Validated globs inside `searchFileContents` and filtered ripgrep results before truncation.
- Enforced cancellable states in `cancelSubAgent` itself and rejected Windows drive-relative globs.
- Removed the obsolete script guard and added direct path-filter and positive-match assertions.
- Handled dialog-container focus explicitly for forward/reverse Tab and made compact Canvas suppress the sidebar atomically.

## Round 16

Scores: interaction 93 (pass), implementation 82. Interaction cleared the confidence bar with no defects in the requested flows. Implementation found an unsupported ripgrep flag that forced every search into fallback.

Corrections:

- Removed `--max-total-count`, enforced post-containment limits, and added a successful fake-ripgrep JSON test with context, summary, escaping paths, and overflow.
- Checked lexical symlinks before realpath resolution and marked truncation only when an additional match exists.
- Shared cancellable-state logic and abort-controller cleanup, added sandbox traversal verification, and updated the documented test count.

## Round 17

Implementation score: 87. No deterministic unapproved tool escape was found; remaining medium issues concerned artifact revision scope, approval-time path races, environment disclosure, and preview networking.

Corrections:

- Persisted artifact storage scope on rows and inherited/inferred it during revisions and Canvas edits.
- Revalidated main and sub-agent write/command paths immediately after approval waits.
- Removed environment dumps from auto-approval and detected all force-bearing `git clean` forms.
- Added ripgrep match/buffer caps, aligned ignore behavior and UTF-16 columns, and blocked preview-session network/resource requests.

## Round 18

Implementation score: 80. The preview request filter had been attached to the shared default session; other findings covered variable expansion, inline HTML networking, and stopped approvals.

Corrections:

- Isolated each external preview in a unique in-memory session before attaching request filters.
- Rejected bare `$` in safe commands and added inline HTML CSP blocking network, forms, frames, objects, and base-URI changes.
- Tagged permission requests by stream, cancelled them on Stop/read-only transitions, cleaned renderer queues, and checked active-stream state before mutations.
- Used shared `..` semantics for artifact scope inference and exposed persisted scope to the renderer.

## Round 19

Implementation score: 84. The remaining high-severity issues were Windows environment expansion and injectable preview navigation; medium issues covered transfer scope and post-Stop request creation.

Corrections:

- Rejected `%` and delayed-expansion metacharacters, then added Windows environment disclosure tests.
- Moved CSP/shim injection to a deterministic document prefix, stripped meta refresh, removed forms/popups, and shared the path with opened HTML files.
- Prevented automatic navigation instead of externally opening it and selected non-preview windows for permission IPC.
- Updated artifact scope on transfer and avoided committing partial workspace moves.
- Added active-stream checks before every approval request and owner-scoped cancellation for sub-agent cancel/dismiss.
- Ignored global mode shortcuts on interactive controls.

## Round 20

Implementation score: 83. Subframe navigation and partial transfer commits remained as high-severity issues; medium findings covered detached popups, permission window selection, empty content, and Full Execute cancellation.

Corrections:

- Added `will-frame-navigate` guards to the main app, detached previews, and artifact-test windows; denied detached `window.open` unconditionally.
- Sanitized fragment HTML and closed artifact-test sessions on every main-window close.
- Made transfers preflight all artifacts, roll back failed writes, and commit rows only after every destination succeeds.
- Registered the main window explicitly for permission IPC, allowed empty artifact edits, and respected effective Full Execute capabilities during mode changes.

## Round 21

Implementation score: 82. Electron 28’s details-object navigation signature invalidated the previous allowlist; test-window load cleanup and rollback edge cases also remained.

Corrections:

- Migrated all frame/main navigation handlers to `details.url` and `details.preventDefault()`.
- Isolated artifact-test networking and destroyed failed-load windows and sessions.
- Allowed empty artifact bodies, restored pre-existing destinations on rollback, and made old-file cleanup best-effort after commit.
- Logged detached-preview failures instead of failing silently.

## Round 22

Scores: implementation 91 (pass), interaction 93 (pass). No high-severity defects remained. Visual had already passed at 91.

Final medium/low cleanup:

- Hydrated empty artifact revisions correctly and failed transfer preflight on unreadable files.
- Ignored subframe/aborted artifact-test load failures and destroyed detached previews on load rejection.
- Allowed literal `*` in exact permission actions, classified `git clean --force`, and preserved inline approval outcomes/errors.
- Left the passing responsive interaction behavior unchanged and updated the documented test count.

## Closing check

Closing regression score: 92/100, with no high-severity findings. Final notes tightened missing-file transfer preflight, retained artifact-test fail-load listeners after ignored subframe failures, and prevented explicit workspace clearing during permission updates. TypeScript, 144/144 targeted tests, and the production bundle pass.

## Final result

- Visual: 91/100 (pass)
- Interaction: 93/100 (pass)
- Implementation: 92/100 (pass)
- Validation: TypeScript, 144/144 targeted tests, and production bundles pass
- Tagged `0.41.0` changelogs and version remain unchanged
