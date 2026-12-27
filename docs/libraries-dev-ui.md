# Libraries.dev UI integration

Reviewed on 2026-12-27 against [Libraries.dev](https://libraries.dev), its [public repository](https://github.com/Jakubantalik/Libraries.dev), package types, and the locally installed npm releases.

Jelico adopts a restrained subset of Libraries.dev components behind local wrappers. The visible text and real application state remain authoritative; animation is supplementary and respects reduced motion.

The official [Libraries.dev skill](https://libraries.dev/skill) and its reference files guided the review and implementation. Only documented free props are used: 20px orbs, 32px avatars, plastic shading, and explicit state wiring. The skill's CLI installer was not run; its safety guidance reserves skill installation and updates for the user. Border Beam was evaluated during the Gauntlet and rejected because approvals are clearer and calmer when static.

## Adopted components

| Package | Jelico use | Integration |
| --- | --- | --- |
| `thinking-orbs@0.3.2` | Real chat, tool, and sub-agent activity | `src/components/StatusIndicators/ActivityOrb.tsx` |
| `bot-avatars@0.2.2` | Stable specialist identities | `src/components/Agents/AgentAvatar.tsx`, agent panel, and Agents & Teams settings |

Thinking Orbs use the tuned 20px inline size and automatic host-theme detection. They are hidden from screen readers when adjacent text already names the activity. Tool state mapping lives in `ActivityOrb.tsx`.

Approvals use a static compact card with one command well, clear scopes, and a polite resolved-status announcement. There is no continuous border animation. Resolved status receives focus so keyboard users are not returned to the document body.

Bot Avatars use deterministic IDs mapped to the documented free shape set. They are decorative when a visible name is adjacent, pause outside active work, and do not replace Jelico's branded assistant avatar or user initials. Selection logic and its regression test live in `src/lib/agentAvatar.ts` and `src/lib/agentAvatar.test.ts`.

## Compact product direction

The Libraries.dev integration sits inside a broader calm-density pass informed by Copilot/Codex workflow patterns and the open-source PandaCode and T3 Code interfaces. Jelico keeps its own branding and 9pt default type while using 24px message avatars, tighter turn spacing, unbordered thinking and tool rows, compact approval scopes, quieter header selectors, a neutral integrated composer, and a 400px default Canvas. Motion remains limited to real activity instead of becoming additional chrome.

## Other package decisions

| Package | Decision | Reason |
| --- | --- | --- |
| `voice-glow` | Deferred | Speech input is currently disabled; revisit if it returns |
| `voice-ring` | Deferred | No dedicated voice surface exists |
| `img-fx` | Deferred | No real image-generation workflow exists; it also needs `three` |
| `border-beam` | Not adopted | Continuous approval emphasis was less calm than a static permission card |
| `liquid-gooey` | Not adopted | Playful morphing does not fit dense product workflows |
| `metal-fx` | Not adopted | Decorative WebGL, no built-in reduced-motion handling, and no suitable surface |
| `distortion-waves` | Not adopted | Whole-view transitions would interrupt frequent task switching |

The separately offered Magnetic UI, Voice position, and Mood recognition on-device models are not part of this integration. They have different model licenses and do not solve a current Jelico UI need.

## Mockup catalog

`mockups/index.html` links every maintained HTML reference and replaces the previous index that pointed to removed PNG captures.

The current-UI mockup at `mockups/libraries-dev-lab.html` is a high-fidelity visual preview that follows Jelico's shell geometry and uses store-free presentational messages and tool rows alongside production activity, approval, and avatar components. Sidebar, header, composer, and settings containers are lightweight preview approximations, not the runtime components themselves. Mockup-only navigation is isolated in a separate harness above the app shell. Run `npm run dev:mockups` and open `http://localhost:5173/mockups/libraries-dev-lab.html`. The renderer-only command does not require an installed Electron binary. Older standalone studies are labeled as archives in the catalog.

## License and version notes

All nine Libraries.dev UI packages are MIT-licensed and support React 18 or newer. The two adopted packages have no additional runtime dependency beyond their documented React peers. Pro/Studio presets and customization services are separate from the MIT runtime packages and are not used.

The public repository can be ahead of npm. This implementation intentionally uses the installed npm APIs for `thinking-orbs@0.3.2` and `bot-avatars@0.2.2`, not unreleased repository-only options. `border-beam@1.4.1` was evaluated and removed during the Gauntlet. On-device models use the separate `LICENSE-MODEL.md` and are excluded.

If another Libraries.dev package is added later, verify its published types, reduced-motion behavior, and notices first. In particular, `metal-fx` carries an additional Apache-2.0 Paper Shaders notice, and `img-fx` adds a Three.js peer dependency.

Source references:

- [Libraries.dev license](https://github.com/Jakubantalik/Libraries.dev/blob/main/LICENSE)
- [Model license](https://github.com/Jakubantalik/Libraries.dev/blob/main/LICENSE-MODEL.md)
- [How to use](https://libraries.dev/how-to-use.html)
- [Libraries.dev skill](https://github.com/Jakubantalik/Libraries.dev/blob/main/skills/libraries-dev/SKILL.md)
