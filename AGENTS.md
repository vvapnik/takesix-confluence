# AGENTS.md

Notes for AI coding agents working in this repository. This project is developed with the help of [Claude Code](https://claude.com/claude-code) (Anthropic).

- Forge app for Confluence Cloud: a Custom UI macro (`src/ui/macro`) and its config editor (`src/ui/config`), built by Vite into `static/` (not committed).
- Keep it Runs on Atlassian: no egress, no remotes, no `external` permissions, no links that carry diagram content off Confluence. Do not enable the viewer menu.
- Logic that does not need the Forge bridge goes into `src/lib` and gets a test in `test/`. The bridge is injected as a `Request` function.
- Macro config values must be plain JSON: no `null`, no nested arrays.
- Checks before handing work back: `npm test`, `npm run typecheck`, `npm run build`, and `forge lint` when logged in.
- Commits follow Conventional Commits, in English.
