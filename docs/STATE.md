# Project state

- **Project:** Gentle day planner ("Gentle Day") — a calm, private, installable day planner that suggests small things to try, for one person
- **Track:** Lite · Blueprint method 1
- **Updated:** 2026-11-19

## Now

- **Lifecycle phase:** 6 Build and verify (phases 1 to 4 done in one Lite plan; phase 5 setup is optional)
- **Stage:** build
- **Phase:** n/a (Lite)
- **Current task:** T-2 — Installable offline shell with a calm theme (todo) · 1 of 17 tasks done
- **Last release:** none yet
- **Next action:** Owner: merge branch `task/t-1-scaffold` into `main`; then build T-2 in a fresh session: /blueprint build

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

- Nothing blocks T-2. Before T-16: create the public GitHub repository (D-13). After T-17: Q-4, whether an outside reminder is needed.
- Merge `task/t-1-scaffold` into `main` (the planning documents are the first commit on `main`; T-1 is committed on the task branch).
- Optional: update Node.js from 24.14.1 to the current 24 LTS patch (24.22.3 on 2026-11-19). jsdom can then move from 29 to 31 (A-5).

## Recent

- 2026-11-19 — T-1 done: Vite React TypeScript scaffold with ESLint, Prettier, Vitest and Playwright; `npm run check` and `npm run e2e` pass. TypeScript stays on 6.0.3, because typescript-eslint does not support 7 (A-5 corrected)
- 2026-11-19 — Profile and Lite plan approved (D-11 constellation, D-12 "Gentle Day", D-13 public repository)
- 2026-11-19 — Idea brief written with the Brief skill
