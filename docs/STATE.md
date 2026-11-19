# Project state

- **Project:** Gentle day planner ("Gentle Day") — a calm, private, installable day planner that suggests small things to try, for one person
- **Track:** Lite · Blueprint method 1
- **Updated:** 2026-11-19

## Now

- **Lifecycle phase:** 6 Build and verify (phases 1 to 4 done in one Lite plan; phase 5 setup is optional)
- **Stage:** build
- **Phase:** n/a (Lite)
- **Current task:** T-3 — Local data layer with migrations (todo) · 2 of 17 tasks done
- **Last release:** none yet
- **Next action:** Owner: merge branch `task/t-2-shell` into `main`; then build T-3 in a fresh session: /blueprint build

## Blueprint

| Stage | Status | Document | Approved |
|---|---|---|---|
| start | approved | docs/profile.md | 2026-11-19 |
| plan | approved | docs/blueprint.md | 2026-11-19 |
| setup | not started (optional on Lite; T-1 wrote a short CLAUDE.md with the commands) | CLAUDE.md · .claude/ · docs/engineering.md | — |
| techdoc | not started (optional until the first build is stable) | docs/technical.md | — |
| guide | not started (optional until the product can be used end to end) | docs/user-guide.md | — |

Other documents: decisions, assumptions and questions in `docs/blueprint.md` · owner's input `docs/idea-brief.md` (Brief skill; approved Blueprint documents win over it) · owner guide `docs/owner-guide.md` (not written yet)

## Waiting on the owner

- Nothing blocks T-3. Before T-16: create the public GitHub repository (D-13). After T-17: Q-4, whether an outside reminder is needed.
- Merge `task/t-2-shell` into `main` (T-2 is committed on its task branch; T-1 is already on `main`).

## Recent

- 2026-11-19 — T-2 done: installable offline shell with four places (Today, Ideas, Journey, Settings), calm light and dark tokens, reduced motion and a calm update note (D-14, D-15). `npm run check` and `npm run e2e` pass (12 e2e tests on desktop Chrome and Pixel 7). vite-plugin-pwa 2.0.0 and @vite-pwa/assets-generator 2.0.0 added; `npm audit` reports 0 runtime vulnerabilities and moderate dev-only findings in `glob`/`minimatch` through workbox-build
- 2026-11-19 — Node.js updated to 24.22.3 on the owner's machine; jsdom moved from 29 to 31, checks and e2e pass
- 2026-11-19 — T-1 done: Vite React TypeScript scaffold with ESLint, Prettier, Vitest and Playwright; `npm run check` and `npm run e2e` pass. TypeScript stays on 6.0.3, because typescript-eslint does not support 7 (A-5 corrected)
- 2026-11-19 — Profile and Lite plan approved (D-11 constellation, D-12 "Gentle Day", D-13 public repository)
- 2026-11-19 — Idea brief written with the Brief skill
