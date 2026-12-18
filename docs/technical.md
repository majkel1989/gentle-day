# Gentle Day — technical documentation

Status: approved 2026-12-18 · Updated: 2026-12-18 · Describes version: 1.1.1

## In short

Gentle Day is a static React and TypeScript app with no backend. Vite builds it, a service worker keeps it available offline, and GitHub Pages serves it. All data lives in the browser's IndexedDB through Dexie. A pure, date-seeded engine chooses the day's ideas from a bundled library.

Commands are in the [README](../README.md) and `CLAUDE.md`. Requirements and decisions (`FR-n`, `D-n`) are in the [blueprint](blueprint.md).

## Architecture

```text
main.tsx ─ LanguageProvider ─ App (hash routes)
                               │
   screens: today  ideas  journey  tasks  interview  shell (settings)
                               │
        ┌──────────────┬───────┴──────┬──────────────┐
     engine          data          library         i18n
  (pure choice)  (Dexie, backup)  (162 ideas)  (en, pl text)
```

Screens read and write through `data/` and never touch Dexie themselves. `engine/` is pure: the day, ideas and preferences go in and ideas come out, with no clock, database or React. This is a convention, not a lint rule.

| Folder in `src/` | Responsibility |
|---|---|
| `today/` | The Today page. `todayData.ts` joins the stored rows, the engine and the library into one view |
| `engine/` | `surprise.ts`, `suggestions.ts`, and the seeded weighted order in `rank.ts` |
| `data/` | Schema, row types, repository functions, backup export and import, storage permission |
| `library/` | Built-in ideas, one file per area, and their Polish words in `pl.ts` |
| `i18n/` | Message catalogs (`catalogs/en.ts`, `catalogs/pl.ts`), plurals, language choice |
| `ideas/`, `tasks/`, `interview/`, `journey/` | The other screens |
| `stuck/`, `sky/`, `greeting/` | "Start here" and the timer, the constellation, the greeting |
| `shell/` | Routes, service worker, update note, backup screens, crash screen |
| `content/` | Banned words per language, date formats |
| `styles/` | Colour, spacing and motion tokens, and the shared rules |
| `test/` | Migration harness, sample rows, frozen backup sample |

`e2e/` holds the Playwright tests, `e2e/upgrade/` the upgrade test, and `public/` the icons. `dist/` is generated.

## How it runs

1. `main.tsx` checks whether this build is new here, registers the service worker, asks for persistent storage and renders.
2. `LanguageProvider` shows nothing until the stored language is read, so the other language never flashes.
3. `App` picks the screen from the address hash. Until the interview is finished or skipped, opening at Today goes there first.
4. `useDayKey` records the day as opened. The app looks at the clock on start, on return to the front and once a minute, so the page moves to a new day after midnight.
5. `loadToday` reads the rows, asks the engine, and stores the day's surprise the first time.

If a page throws while drawing, the `ErrorBoundary` around it in `App` shows `CrashScreen` instead, and the menu keeps working. A second one in `main.tsx` covers the frame around the pages (D-38).

Rules that are easy to break:

- A day is a `YYYY-MM-DD` key in the device's time zone, not a timestamp.
- The same seed gives the same order. Changing `rank.ts` reshuffles every day's suggestions.
- A waiting new version takes over only while the app is in the background (D-14).
- A tried idea is never removed from `ideaLog`, because its star must stay.

## Data

The database is `gentle-day`, schema version 1, with ten tables declared in `src/data/schema.ts`: `settings`, `interviewAnswers`, `picks`, `tasks`, `ideaStates`, `ideaLog`, `ideaEdits`, `ownIdeas`, `reflections` and `openedDays`. Row types are in `src/data/types.ts`. For example, a pick:

```json
{ "id": 1, "day": "2026-12-18", "ref": { "kind": "idea", "ideaId": "body-001" }, "status": "open", "carriedCount": 0, "shrunk": false }
```

Edits to built-in ideas store only the changed fields, over the library. A backup is one JSON file with `app`, `formatVersion`, `schemaVersion`, `exportedAt` and every row in `tables`. Import checks the file, upgrades an older one in a temporary database, saves the current data to a file, then replaces every table in one transaction (D-35). The build marker for the update note is the only thing in localStorage.

## Testing

- `npm run check`: formatting, lint, types, and unit and component tests beside the code. Test names start with the criterion they check, such as `FR-3.a`.
- `npm run e2e`: the production build on desktop Chrome and an emulated Pixel 7, in English and Polish, including accessibility, offline use and network silence.
- `npm run e2e:upgrade`: saves data with the live version, updates to this one and checks that every row survived (D-25). It needs network access.

`.github/workflows/deploy.yml` runs all three on every push to `main`, then publishes. Its hardening rules are in D-24. No automated test covers a real phone or a browser other than Chromium.

## Security and privacy

There are no accounts, secrets, analytics or requests to other hosts. `e2e/privacy.spec.ts` checks that using the app makes no network request. Backup files are plain, unencrypted text. The main risk is losing data, which persistent storage, the migration and upgrade tests, and backups reduce.

## Changing it

### Add a built-in idea

1. Add it to its area's file in `src/library/` with the next free number. Never reuse or change an ID, because stored rows point to it.
2. Add its Polish words under the same ID in `src/library/pl.ts`.
3. Run `npm test -- library`.

### Change on-screen text

1. Change the line in both `src/i18n/catalogs/en.ts` and `pl.ts`. The type check refuses a missing one.
2. Run `npm run check`, which also checks the wording against the banned words.

### Store something new

1. For a single value, add a key to `SettingsValues` in `src/data/types.ts`. No migration is needed.
2. For a new table, index or row shape, add a version to `SCHEMA_VERSIONS` with an upgrade function. Never edit a released version.
3. Add its rows to `src/test/sampleRows.ts` and a migration test with `src/test/migrationHarness.ts`.
4. Run `npm run check` and `npm run e2e:upgrade`.

### Tune the suggestions

1. Change the weights in `src/engine/rank.ts`, or the repeat and variety rules in `src/engine/surprise.ts`.
2. Run `npm test -- engine`.

## Where decisions live in the code

| Where | Requirements | Decisions |
|---|---|---|
| `src/today/`, `src/engine/` | FR-3, FR-4 | D-17, D-27 |
| `src/tasks/` | FR-5 | D-29 |
| `src/stuck/` | FR-6 | D-30 |
| `src/ideas/`, `src/library/` | FR-2 | D-31 |
| `src/interview/` | FR-1 | D-28 |
| `src/journey/`, `src/sky/`, `src/greeting/` | FR-7, FR-8, FR-9 | D-32, D-33, D-34 |
| `src/data/`, `src/shell/` | FR-10, NFR-1, NFR-5 | D-4, D-14, D-16, D-35, D-38 |
| `src/i18n/` | FR-11 | D-36 |
| `src/content/`, `src/styles/` | NFR-3, NFR-6 | — |
| `e2e/upgrade/`, `.github/workflows/` | NFR-2, NFR-5 | D-24, D-25 |

## Known gaps and limits

- The crash screen needs the language to be read and React to start. An error before that still leaves the page blank. The data is not affected.
- Nothing announces security updates to dependencies or pinned actions. Dependabot is listed as Later in D-24.
- On 2026-12-18 `npm audit --omit=dev` found 0 vulnerabilities, so the shipped app has none reported. The development tools have 4 moderate ones, all from the `glob` 11 that workbox-build uses. They cannot be triggered here, because it only lists `dist/` with our own fixed patterns, and they wait on a workbox-build release. Do not run `npm audit fix --force`: it would downgrade vite-plugin-pwa.
- TypeScript stays on 6.0 until typescript-eslint supports 7 (A-5).
- After a schema change, older code cannot open the database, so a rollback means a new fixed version.
