# Interface Polish

Jelico's built-in **Interface Polish** skill is a project-specific workflow for product UI and generated HTML artifacts. It favors calm density, truthful activity, accessible interaction, and review of the rendered result over decorative redesigns.

The skill is defined in `shared/skills.ts` and is injected into main-chat prompts when Jelico's relevance matcher selects it for the current request. It is not automatically added to sub-agent prompts. This document is the longer design and review reference; it is not automatically added to prompts.

## Product stance

Jelico is a working desktop assistant, not a marketing site. The interface should help someone understand what the agent is doing, inspect or approve work, and return to the conversation without visual noise.

The default posture is:

- Preserve Jelico's brand, tokens, component conventions, and runtime contracts.
- Show the current task and meaningful state before secondary detail.
- Use lists, rows, tables, and open sections for dense information. Reserve cards for discrete objects or decisions.
- Let content determine width. Avoid uniform card grids and full-width boxes around every fragment.
- Use real application state and real content. Never manufacture activity, progress, success, metrics, sources, or product claims.
- Prefer restrained, interruptible feedback. Motion is not a substitute for status text.
- Review the actual Electron or browser result, including interaction and failure states.

A visual request does not authorize unrelated provider, IPC, persistence, or agent-runtime changes.

## Implementation workflow

### 1. Establish the existing contract

Read the implementation and its surrounding system before editing:

- Components and parent layout
- Theme, color, spacing, radius, typography, and motion tokens
- Loading, empty, error, success, disabled, and selected states
- Keyboard, focus, pointer, and reduced-motion behavior
- Real stores and request states that drive the UI

Run the existing flow when practical. Identify the primary user task and the smallest useful change. Reuse an existing primitive before adding another.

### 2. Build calm density

- Keep neutral surfaces distinct without giving every region a border and shadow.
- Use the established accent as a signal for selection, focus, status, and primary action rather than as decoration across the viewport.
- Use flat stroke icons with accessible names. Do not use emoji as interface icons.
- Keep text roles consistent. Metadata may be quieter and smaller, but must remain legible.
- Group related information through alignment and spacing before adding containers.
- Avoid cards inside cards, repeated stat-card rows, icon tiles above every title, eyebrow labels, colored side stripes, and decorative gradient or glass treatments.
- Put advanced detail and raw input/output behind disclosure. Do not hide the state needed to make the current decision.

### 3. Make activity truthful and stable

For chat and agent surfaces:

- Keep streamed answer text in one stable container and handle unfinished Markdown conservatively.
- Auto-follow only while the reader is at the bottom. If they scroll up, preserve their position and offer a jump-to-latest action.
- Keep the status row stable as phases change. Show only named steps and timers backed by real state.
- Avoid decorative blinking cursors, pulsing status dots, and multiple simultaneous activity animations.
- Render a tool call as a compact summary with its real status and elapsed time when available. Fold arguments and results, group repetitive activity, redact secrets, and keep failures recoverable.
- Show sub-agent summaries by default. Reveal worker lanes and raw activity on demand rather than giving every worker equal visual weight.
- Keep message actions out of the streaming layout and reserve their space when needed.

For approvals:

- State the exact action, material inputs, risk, and reversibility.
- Keep Approve and Deny clear, with editing before approval when the workflow supports it.
- Never pre-select approval for a destructive action.
- Preserve the decision after resolution so the transcript remains an accurate record.

### 4. Make interaction complete

Every interactive element needs:

- An accessible name and a semantic native control where possible
- Keyboard operation and logical tab order
- A visible, high-contrast `:focus-visible` indicator
- A touch-friendly hit area even if the visible icon is smaller
- Disabled, loading, and error behavior where those states can occur

Menus and popovers must escape clipping ancestors, support Escape and appropriate light dismissal, stay inside the viewport, and restore focus. Modal dialogs need focus containment and an inert background. Do not use a modal when an inline disclosure or row action can complete the task.

Keep dimensions stable across state changes. Do not change border widths on focus, shift neighboring content on hover, or insert a late error row that moves the primary control.

Motion should use short, purposeful transform or opacity transitions. Avoid `transition: all`, routine layout-property animation, bounce, hover lifting, and decorative loops. High-frequency actions should use little or no motion. Reduced-motion mode must preserve immediate, understandable feedback.

## HTML artifact finish gate

Treat a generated artifact as a working interface, not a screenshot. Before calling it complete, verify:

- A small local token block controls color, type, spacing, radii, and motion.
- The layout responds to narrow and wide containers without horizontal overflow.
- Card widths and rows follow their content rather than a generic dashboard template.
- Every visible control performs its stated action or is honestly disabled.
- No placeholder links, lorem ipsum, demo labels, invented metrics, fake sources, or false success messages remain.
- Data views include useful loading, empty, error, and populated states.
- Backend-dependent behavior is omitted or explicitly presented as a local demonstration; the artifact does not claim to send, save, authenticate, or persist when it cannot.
- Keyboard focus, labels, contrast, status text, and reduced-motion behavior work inside the artifact.
- Long content, narrow widths, empty data, and failures remain usable.
- The artifact has been opened and exercised in a browser, not judged only from its source.

## Rendered review checklist

Use the real Electron shell for Jelico changes and a browser for HTML artifacts. Cover the states relevant to the change rather than taking one ideal screenshot.

1. Run the relevant type checks and automated tests.
2. Exercise the primary flow with real or clearly identified test data.
3. Check narrow and wide layouts, long labels, long messages, and overflow.
4. Check loading, empty, error, success, disabled, and selected states where applicable.
5. Navigate the changed flow by keyboard and inspect focus entry, containment, and restoration.
6. Check supported light and dark themes, enlarged text or zoom, and reduced motion.
7. Confirm that streaming and asynchronous updates do not fight scrolling or move controls unexpectedly.
8. Fix discovered defects and repeat the affected checks.

A screenshot is useful evidence, but it cannot prove keyboard behavior, live state transitions, scroll anchoring, or whether controls work.

## Research sources and licensing

Reviewed on 2026-12-23. These sources informed the rule set; the Jelico skill and this document are an original project-specific synthesis, not a vendored copy of another skill or component catalog.

| Source | Useful contribution | Verified terms |
| --- | --- | --- |
| [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) | Interaction, animation, typography, and accessibility review guidance | MIT |
| [Emil Kowalski's skills](https://github.com/emilkowalski/skills) | Restrained interface and motion review | MIT |
| [Libraries.dev](https://github.com/Jakubantalik/Libraries.dev) | Activity indicators and specialist avatars; approval emphasis was evaluated and rejected | UI packages are MIT; Pro/Studio and on-device model licenses are separate |
| [Impeccable](https://github.com/pbakaus/impeccable) | Product-oriented Operate guidance, craft floors, and Electron/browser audit ideas | Apache-2.0 |
| [Hallmark](https://github.com/Nutlope/hallmark) | Mechanical anti-slop checks, component states, and the distinction between app and landing-page rules | MIT |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Typography, spacing, visual restraint, copy checks, and browser review | MIT |
| [Uizze](https://github.com/uizze/uizze) | Finish counts and reference-driven UI critique | Mixed by package: MIT and Apache-2.0 skill packages; separate service terms apply to commercial reference content |
| [affectUI](https://github.com/flohoeller/affectui) | AI chat, streaming, tool activity, approval, and sub-agent interaction patterns | Free repository items are MIT; Pro items and other site content have separate commercial terms |

No third-party component source, theme catalog, screenshots, paid reference content, or substantial skill text is included here. If future work copies or adapts substantial third-party material, retain the applicable copyright, license, and notice information and mark modifications as required. Do not treat an open-source skill license as permission to reuse a service's screenshots, fonts, paid components, or reference library.

The vendored Beautiful UI reference sources under `mockups/beautifului-registry/` have their own manifest and license trail; they are design references, not part of the Interface Polish skill.
