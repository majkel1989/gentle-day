# Project state

- **Project:** Gentle day planner ("Gentle Day") — a calm, private, installable day planner that suggests small things to try, for one person
- **Track:** Lite · Blueprint method 1
- **Updated:** 2026-11-20

## Now

- **Lifecycle phase:** 6 Build and verify (phases 1 to 4 done in one Lite plan; phase 5 setup is optional)
- **Stage:** build
- **Phase:** n/a (Lite)
- **Current task:** T-5 — Suggestion engine (todo) · 4 of 17 tasks done
- **Last release:** none yet
- **Next action:** Owner: review and merge branch `task/t-4-library` into `main`; then build T-5 (deep tier) in a fresh session: /blueprint build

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

- Merge `task/t-4-library` into `main` once it is committed. Before T-16: create the public GitHub repository (D-13). After T-17: Q-4, whether an outside reminder is needed.

## Recent

- 2026-11-20 — T-4 done on branch `task/t-4-library`: built-in library of 162 ideas, 18 in each of the nine areas, each with a time, an energy level, a tiny first step and mostly a door (FR-2.a); a shared banned-word list (NFR-6) that T-15 reuses; `IdeaFields.area` now the nine area IDs. The owner reviewed 20 random ideas and reported 5 or fewer dropped (A-2 confirmed). `npm run check` (74 tests) and `npm run e2e` (14 tests) pass. No new dependencies

- 2026-11-20 — `task/t-3-data` merged into `main` (fast-forward)
- 2026-11-20 — T-3 done on branch `task/t-3-data`: Dexie database with a version 1 schema for all ten kinds of owner data, typed repository functions, a persistent-storage request at start with its status in Settings (NFR-5.a), and a migration test harness with a frozen version 1 (NFR-5.b, D-16). `npm run check` (60 tests) and `npm run e2e` (14 tests) pass. dexie 4.4.7 and, for tests, fake-indexeddb 6.2.8 added; `npm audit --omit=dev` reports 0 vulnerabilities

- 2026-11-19 — `task/t-2-shell` merged into `main` (fast-forward)
- 2026-11-19 — T-2 done: installable offline shell with four places (Today, Ideas, Journey, Settings), calm light and dark tokens, reduced motion and a calm update note (D-14, D-15). `npm run check` and `npm run e2e` pass (12 e2e tests on desktop Chrome and Pixel 7). vite-plugin-pwa 2.0.0 and @vite-pwa/assets-generator 2.0.0 added; `npm audit` reports 0 runtime vulnerabilities and moderate dev-only findings in `glob`/`minimatch` through workbox-build
- 2026-11-19 — Node.js updated to 24.22.3 on the owner's machine; jsdom moved from 29 to 31, checks and e2e pass
- 2026-11-19 — T-1 done: Vite React TypeScript scaffold with ESLint, Prettier, Vitest and Playwright; `npm run check` and `npm run e2e` pass. TypeScript stays on 6.0.3, because typescript-eslint does not support 7 (A-5 corrected)
- 2026-11-19 — Profile and Lite plan approved (D-11 constellation, D-12 "Gentle Day", D-13 public repository)
- 2026-11-19 — Idea brief written with the Brief skill
