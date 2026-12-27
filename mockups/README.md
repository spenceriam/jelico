# Jelico UI/UX mockups

Open `index.html` for the complete catalog. Most references are standalone HTML and can be opened directly.

## Libraries.dev React lab

`libraries-dev-lab.html` is a high-fidelity preview of the compact Jelico direction. It follows the production shell geometry and uses store-free presentational messages and tool rows alongside the real activity, approval, and agent components, backed by `thinking-orbs` and `bot-avatars`. Sidebar, header, composer, Canvas, and settings containers are lightweight preview approximations rather than the runtime containers. Preview state uses only the `jelico:mockup:*` storage keys and never writes production theme, mode, or sidebar preferences. Run it through Vite:

```bash
npm run dev:mockups
```

Then open:

```text
http://localhost:5173/mockups/libraries-dev-lab.html
```

The mockup uses the same 9pt default app/chat scale as Jelico and includes a light/dark switch, a normal document Canvas with Preview/Code tabs, approval resolution, and the Agents & Teams settings surface. Its controls are isolated in a small mockup harness above the app shell.

## Archived references

The following studies are retained for implementation history. They are not presented as the current Jelico interface direction.

- `thread-calm-v2.html`: calm thread and progressive disclosure
- `thread-states.html`: activity, failure, sub-agent, and approval states
- `jelico-thread.html`: extended card and artifact explorations
- `agent-team-settings.html`: team and roster settings
- `beautifului-lab.html`: Beautiful UI component study in Jelico tokens
- `beautifului-review.html`: initial component evaluation
- `beautifului-registry/`: MIT reference source manifest and components

The old PNG captures were intentionally removed. The interactive HTML references are the maintained source of truth.
