# Gentle Day — project instructions

A calm, private, installable day planner for one person. All data stays on the device.

Managed with Blueprint (Lite track). Start from `docs/STATE.md`. The plan, requirements, decisions and
tasks are in `docs/blueprint.md`, which wins over `docs/idea-brief.md`. Finished tasks are in
`docs/blueprint-archive.md`. The folder map and the recipes for common changes are in `docs/technical.md`.

## How we work

- Build one task at a time with `/blueprint build`. Any new request or bug goes through `/brief change`, so the plan stays true.
- A task is done when every "Done when" item has evidence, the diff was self-reviewed, the checks pass, the documents it
  names are updated and `docs/STATE.md` is current. Report only what you verified in this session, and list what is unverified.

## Commands (confirmed in T-1)

- `npm run check`: format check, lint, type check, unit and component tests. Run it before saying a task is done.
- `npm run e2e`: builds, serves with `vite preview` at http://localhost:4173/gentle-day/ and runs Playwright (desktop Chrome and Pixel 7).
  The Polish checks use the same build with a `pl-PL` browser.
  Filter with `npm run e2e -- <name>`. Needs `npx playwright install chromium` once per machine.
- `npm run e2e:upgrade`: the upgrade test (NFR-5.c, D-25). Rebuilds the live commit from the live `version.json`, saves
  data with it, updates to the working tree's build on one origin and checks every row survived. `-- --from <commit>`
  uses another previous build, `-- --live <url>` another site. Runs in CI before every deploy; run it before pushing a
  new schema version.
- `npm test -- <name>`: Vitest on matching files. `npm run format` fixes formatting.
- `npm run dev` (http://localhost:5173/gentle-day/), `npm run build`, `npm run preview`.

## Rules for this project

- TypeScript 6.0 strict, with typescript-eslint `strictTypeChecked`: no `any`, no non-null assertions.
  Stay on TypeScript 6.0 until typescript-eslint supports 7 (A-5).
- Unit and component tests live next to the code as `*.test.ts(x)` under `src/`; end-to-end tests live in `e2e/`.
  Name each test after the acceptance criterion it checks, such as `FR-3.a`.
- Data lives in IndexedDB through Dexie (`src/data/`). Never edit a released schema version: add a new one to
  `SCHEMA_VERSIONS` with an upgrade function and a test using `src/test/migrationHarness.ts` (NFR-5.b, D-16).
- No network requests at run time and no third-party scripts, fonts or assets (NFR-2).
- Calm wording only: nothing that counts what was missed or pressures (NFR-6).
- npm scripts stay cross-platform (Windows PowerShell and CI): no bash-only commands.
- Commits: Conventional Commits with the task ID (D-10), one short-lived branch per task, and ask the owner
  before each commit. Never push without asking.
- `docs/` is excluded from Prettier: edit planning documents by hand.
- Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. Any change to that file keeps D-24:
  permissions per job, every action pinned to a full commit hash with its release comment, the `pages` queue, and a
  deploy job that runs no code.

@docs/STATE.md
