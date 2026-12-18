# Project state

- **Project:** Gentle day planner ("Gentle Day") — a calm, private, installable day planner that suggests small things to try, for one person
- **Track:** Lite · Blueprint method 1
- **Updated:** 2026-12-18

## Now

- **Lifecycle phase:** 8 Operate and evolve (phases 1 to 4 done in one Lite plan; phase 5 setup is optional)
- **Stage:** maintain
- **Phase:** n/a (Lite)
- **Current task:** none · 27 of 27 tasks done
- **Last release:** 1.1.1, 2026-12-18 (tag `v1.1.1`)
- **Next action:** Owner: keep the weekly review (D-26) and the goal checks on 2026-12-31 (4 weeks, G-2) and 2027-01-14 (6 weeks, G-2); bring anything that feels off with `/brief change <request>`. A task that adds a schema version adds its sample rows to `src/test/sampleRows.ts` and runs `npm run e2e:upgrade` before the push

## Blueprint

| Stage | Status | Document | Approved |
|---|---|---|---|
| start | approved | docs/profile.md | 2026-11-19 |
| plan | approved | docs/blueprint.md | 2026-11-19 |
| setup | not started (optional on Lite; T-1 wrote a short CLAUDE.md with the commands) | CLAUDE.md · .claude/ · docs/engineering.md | — |
| techdoc | approved | docs/technical.md | 2026-12-18 |
| guide | approved | docs/user-guide.md | 2026-12-18 |

Other documents: decisions, assumptions and questions in `docs/blueprint.md` · owner's input `docs/idea-brief.md` (Brief skill; approved Blueprint documents win over it) · owner guide `docs/owner-guide.md` · release notes `CHANGELOG.md`

## Waiting on the owner

- Every push to `main` now deploys, so each push still needs your go-ahead. Export a backup on the phone from time to time and copy it off the phone; from T-14 on, Today shows a gentle hint when the last backup is 30 days old. Day 1 of the goal measures was 2026-12-03 (D-23). Export a backup on day 8, 2026-12-10, so the G-1 count over days 1 to 7 can be read. The goal checks fall on 2026-12-10 (1 week), 2026-12-17 (2 weeks, with G-1's calm rating), 2026-12-31 (4 weeks, G-2) and 2027-01-14 (6 weeks, G-2).
- From T-18 on, the weekly review (D-26): keep a short note on the phone of anything that feels off, and once a week turn it into change requests with `/brief change <request>`, one per run. Data at risk or an app that will not open goes to `/brief change` at once. From day 1 on, also rate how calm the week felt, from 1 to 5 (G-1). Day 1 was 2026-12-03, so the reviews fall on days 8, 15, 22, 29 and so on: 2026-12-10, 12-17, 12-24, 12-31 and every 7 days after, together with the goal checks. Each review leaves one line under Recent.
- Optional: delete the merged local branches `task/t-16-deploy`, `task/t-19-backup`, `task/t-7-today` `task/t-20-upgrade-test` `task/t-6-interview`, `task/t-8-own-tasks`, `task/t-9-help-when-stuck` and `fix/t-20-upgrade-interview` when you like (`git branch -d <name>`).

## Recent

- 2026-12-18 — Two-week check and weekly review (due 2026-12-17, owner-reported): calm rating 4 out of 5 over the two weeks, so G-1's calm measure (4 or higher) is met. With the first-week count from T-17, both owner-read measures of G-1 are met. The wording of "I'm stuck" came up and was changed in 1.1.1 (T-27). Next review 2026-12-24

- 2026-12-18 — Release 1.1.1 at the owner's request: the new "Start here" button (T-27), nothing else. `npm run check` (427 tests), `npm run e2e` (122, 2 skipped) and `npm run e2e:upgrade` (4) pass. No schema change. The tag `v1.1.1` is set after the live app is checked, and its message holds the result

- 2026-12-18 — T-27 done on branch `task/t-27-start-here`, merged into `main` and pushed at the owner's request (released as 1.1.1): the "I'm stuck" button now reads "Start here" ("Zacznij tu") and shows just the smallest step (FR-6.a, D-39, the owner's choice). `npm run check` (427 tests) and `npm run e2e` (122, 2 skipped) pass. No schema change and no new dependencies

- 2026-12-18 — T-26 done and released as 1.1.0, approved by the owner, merged into `main` from `task/t-26-crash-screen` and pushed: a page that cannot be drawn now shows calm words, "Export a backup" and "Reload" in both languages, and the other places keep working (NFR-5.d, D-38). `npm run check` (427 tests), `npm run e2e` (122, 2 skipped) and `npm run e2e:upgrade` (4) pass. No schema change and no new dependencies. The tag `v1.1.0` is set after the live app is checked, and its message holds the result

- 2026-12-18 — T-25 done on branch `task/t-25-dev-tools`, merged into `main` and pushed at the owner's request: security fixes for the development tools, in the lock file only. The critical finding (`cross-spawn`) is gone; 4 moderate ones wait on a workbox-build release and cannot be triggered here. The built app is unchanged. `npm run check` (421 tests), `npm run e2e` (112, 2 skipped) and `npm run e2e:upgrade` (4) pass

- 2026-12-18 — Release 1.0.0, approved by the owner, merged into `main` from `release/1.0.0` and pushed: the version, `CHANGELOG.md`, the user guide, the owner guide, the technical documentation and a corrected README. No app code changed. The gate report is at the end of `docs/blueprint.md`, and the numbering rule is D-37. `npm run check`, `npm run e2e` (112, 2 skipped) and `npm run e2e:upgrade` (4, from live `c51db75`) pass. The tag `v1.0.0` is set after the live app is checked, and its message holds the result

- 2026-12-18 — T-17 done (owner-reported): opening the app to having picked something takes under 2 minutes (FR-4.e); the app was opened on 5 or 6 of days 1 to 7 (G-1 first-week measure met); Settings still shows the storage as kept safe after 15 days (A-4 confirmed); Q-4 answered: the greeting is enough, no outside reminder. All 24 tasks are done

- 2026-12-18 — T-23 done and T-24 seen on the phone: after the deploy of `b721a0e` the owner checked the app on the phone, in Polish and with the tidied screens, and reported all good

- 2026-12-18 — Change and build, T-24 "Tidy every screen", built on branch `task/t-24-screen-polish` and, after the owner saw the before and after screenshots, merged into `main` (fast-forward), pushed and the branch deleted: at the owner's request every screen was looked at in Polish and English, light and dark, phone and computer, and tidied with one set of spacing, heading, button, field and card rules. "I'm stuck" now sits in the row with the other buttons, the weekdays take two columns, a chosen option is tinted, "Choose File" looks like the other buttons, and panels fade in. No text, requirement or schema change and no new dependency. `npm run check` (421 tests) and `npm run e2e` (112, 2 skipped) pass. Not yet seen on the phone

- 2026-12-18 — T-23, second native-wording pass merged into `main` (fast-forward) at the owner's request, and the branch `task/t-23-polish-native` deleted. `npm run e2e:upgrade` passes (4 of 4). The push deploys the new Polish wording to the phone

- 2026-12-18 — T-23, second native-wording pass on branch `task/t-23-polish-native`, because the owner found the Polish still far from native in places: every part was written again from the English without looking at the old text, judged against a line-by-line critique, read by a Polish-only reader and edited by hand. About 190 idea lines and 60 screen lines changed. The owner read `polish-review.md` and reported no changes. `npm run check` (421 tests) and `npm run e2e` (112, 2 skipped) pass. No schema change and no new dependencies

- 2026-12-18 — T-23 merged into `main` (fast-forward) at the owner's request, and the branch `task/t-23-polish` deleted. The push deploys Polish to the phone

- 2026-12-18 — T-23, Polish turned on, on branch `task/t-23-polish`: the owner reviewed the Polish and reported no changes, so the app now offers Polish and English. A Polish device opens in Polish and Settings has the choice. The separate `polish-preview` build is gone; the Polish checks run on the normal build. `npm run check` (421 tests), `npm run e2e` (112, 2 skipped) and `npm run e2e:upgrade` (4, from live `de58f35`) pass. No schema change and no new dependencies. Left: merge, deploy and the check on the phone

- 2026-12-18 — T-23, native-wording pass on branch `task/t-23-polish`: every Polish line was read again by Polish editors against the English and about 235 lines were reworded so they read as written in Polish, not translated (screens and all ideas). `polish-review.md` was written again for the owner's review. `npm run check` (421 tests) and `npm run e2e` (112, 2 skipped) pass. No schema change and no new dependencies

- 2026-12-18 — T-23 first part, on branch `task/t-23-polish`: Polish words for all 162 ideas (`src/library/pl.ts`), the review file script (`npm run review:polish`) and tests for FR-11.d, the backup round trip and the language switch. Polish is still not offered; it is turned on after the owner's review. `npm run check` (421 tests), `npm run e2e` and `npm run e2e:upgrade` (4) pass. No schema change and no new dependencies

- 2026-12-18 — T-22 done: every screen has Polish text (`src/i18n/catalogs/pl.ts`), with Polish dates, plurals and a banned-word list for inflected forms. Polish is not offered yet, and built-in ideas stay English until T-23. The accessibility checks run in both languages through a `polish-preview` build. `npm run check` (411 tests) and `npm run e2e` (104, 2 skipped) pass. No schema change and no new dependencies

- 2026-12-18 — T-21 done, built on branch `task/t-21-language`, merged into `main`: all on-screen text now lives in a typed English catalog (`src/i18n/`), with a language setting, the device-language rule and a Settings choice that stays hidden while only English is offered. English reads as before. `npm run check` (372 tests), `npm run e2e` (73, 1 skipped) and `npm run e2e:upgrade` (4, from the live build) pass. No schema change and no new dependencies

- 2026-12-18 — Change (feature): Polish and English (FR-11, D-36). The whole app, every screen and every built-in idea, can be read in Polish; a new install follows the device's language and Settings has the choice; the owner's own text stays as typed; Polish is gender-neutral; the home-screen name stays "Gentle Day". Three new tasks: T-21 the language mechanism with English only (L), T-22 the Polish screens (M), T-23 the Polish ideas, the owner's review and turning Polish on (L). Polish is offered only after T-23. A-1 changed for on-screen text; NFR-3 and NFR-6 hold in both languages. No schema change and no new dependency. Traceability check OK

- 2026-12-18 — T-15 and the Settings line merged into `main` through pull request 1 and deployed (run passed, the live `version.json` names `bf08aee`)

- 2026-12-18 — Change (small tweak), on the same branch: Settings no longer opens with the placeholder "Settings will appear here."; the line is gone and the other places keep theirs. `npm run check` (359 tests) and `npm run e2e` (73, 1 skipped) pass. No requirement or schema change

- 2026-12-18 — T-15 done on branch `task/t-15-checks`: automated checks now cover all on-screen wording, warning colours, accessibility of every screen in light and dark, keyboard reach, font size and network silence. `npm run check` (358 tests) and `npm run e2e` (73, 1 skipped) pass. One new development dependency (@axe-core/playwright 4.14.1); no app code changed

- 2026-12-18 — T-14 done, merged into `main`, pushed and deployed (run passed, the live `version.json` names `310a732`): "Restore from a backup" in Settings checks the file, asks first, upgrades an older file through the migrations, saves what is on the device to `gentle-day-before-restore-<day>.json`, and replaces every table in one transaction; Today shows a gentle backup hint at most once a week when the last backup is 30 days old (D-35). `npm run check` (350 tests) and `npm run e2e` (40) pass. No schema change and no new dependencies. Not yet tried on the phone

- 2026-12-18 — T-13 done, merged into `main`, pushed and deployed (run passed, the live `version.json` names `d526cf8`): a greeting on Today for the time of day, different each day, with a plain "welcome back" after a gap (D-34). `npm run check` (293 tests) and `npm run e2e` (36) pass. No schema change and no new dependencies

- 2026-12-18 — T-12 done, merged into `main`, pushed and deployed (run passed, the live `version.json` names `b003eb6`): the night sky at the top of Journey, one star for each idea tried on a day, a constellation per area, a text description and a soft twinkle that "reduce motion" turns off (D-33). `npm run check` (282 tests) and `npm run e2e` (36) pass. No schema change and no new dependencies

- 2026-12-18 — T-11 done, merged into `main`, pushed and deployed (run passed, the live `version.json` names `b1be38e`): an optional evening question on Today from 16:00, and the Journey place with a history of tried things and reflections (edit, delete), saved ideas and a closed "Your journey so far" for G-2 (D-32). G-1 is still read from a backup file. `npm run check` (269 tests) and `npm run e2e` (34) pass. No schema change and no new dependencies

- 2026-12-18 — T-10 done, built on branch `task/t-10-library`, merged into `main`: the Ideas place with filters, save, hide, own ideas with drafts, and editing any idea (D-31). `npm run check` (257 tests) and `npm run e2e` (32) pass. No schema change and no new dependencies

- 2026-12-18 — T-9 done, built on branch `task/t-9-help-when-stuck`, merged into `main`: "I'm stuck" on every open item on Today (first step, or a prompt to write one), a five-minute timer that survives sleep and closing the app, and a "Low energy today" checkbox (D-30). `npm run check` (235 tests) and `npm run e2e` (30) pass. New settings key `fiveMinutes`, no schema change and no new dependencies. Not yet tried on the phone

- 2026-12-18 — T-8 done: deployed (run passed, build 2m4s, deploy 10 s): `npm run check` 221 tests, `npm run e2e` 30, and the upgrade step tested the live T-6 build against T-8 (4 of 4, 25 s). The live `version.json` names commit `d43369d` (the upgrade test fix on top of T-8). Not yet tried on the phone

- 2026-12-18 — T-8 merged into `main` and pushed (`f0eaf90`). Its deploy did not run: the upgrade test failed, because the live T-6 build offers the interview on a fresh open and the test expected Today. The test now skips the offer when the previous build makes one; `npm run e2e:upgrade` from the live T-6 build to T-8 passes (4 of 4), and `npm run check` (221 tests) passes

- 2026-12-18 — T-8 built on branch `task/t-8-own-tasks`, not committed: own one-off tasks and weekday routines on a new page reached from Today, with edit, pause and delete. Things due today are offered on Today and count toward the three once picked (D-29). `npm run check` (221 tests) and `npm run e2e` (30) pass. No schema change and no new dependencies

- 2026-12-16 — T-6 done: merged into `main` (fast-forward) and pushed. The deploy run passed (build 1m41s, deploy 16 s): `npm run check` 198 tests, `npm run e2e` 28, and the upgrade step tested the live T-20 build against T-6 (4 of 4, 17 s). The live `version.json` names the T-6 commit. The phone gets the questions once on its next open after the update

- 2026-12-16 — T-6 built on branch `task/t-6-interview`, not committed: the optional interview of five questions (what you enjoy, usual energy, free time, areas to explore, anything to leave out), each skippable and saved at once. Until it is finished or skipped, an open at Today carries on with it, so the phone is offered it once after this update; one tap goes to Today. Settings has "Change your answers". Today now leans its suggestions on the answers and leaves out the areas marked, through the engine's `Preferences`. D-28 records the choices; A-8 confirmed (areas only). New settings key `interviewOffer`, no schema change. `npm run check` (198 tests), `npm run e2e` (28) and `npm run e2e:upgrade` (4, from the live T-20 build) pass. No new dependencies

- 2026-12-16 — T-20 done: merged into `main` (fast-forward) and pushed. The deploy run passed, and its upgrade step tested the live T-7 build against T-20 in 24 s (4 of 4). The live `version.json` names the T-20 commit. `npm run e2e:upgrade` also passes in Windows PowerShell, after Playwright's Chromium was installed there. From now on, nothing deploys unless an update from the live build keeps every row

- 2026-12-16 — T-20 built on branch `task/t-20-upgrade-test`, not committed: `npm run e2e:upgrade` rebuilds the live commit (`cfdfca2`, the T-7 build) in a temporary worktree, saves data in all ten tables with it, updates to the new build on one origin the phone's way, and checks with a T-19 export that every row survived, with a second tab open too (4 of 4 passed, 1m47s locally). Mutation checks (an upgrade that empties a table, another database name, an export missing a table) each make it fail, and a wrong live address or commit fails with a plain message. A-10 confirmed. The workflow runs it before the upload. `npm run check` (174 tests) and `npm run e2e` (22) pass. No new dependencies. Passes in Windows PowerShell too (4 of 4, after installing Playwright's Chromium there). Waits on the push for the first CI run

- 2026-12-03 — T-7 done: merged into `main` and deployed (run passed, the live `version.json` names the T-7 commit). On the phone the Today page looked as expected, and a backup held that day under `openedDays` (owner-reported). Day 1 of the goal measures is 2026-12-03 (D-23). FR-4.e is timed in T-17

- 2026-12-03 — T-7 built on branch `task/t-7-today`: the Today page shows the date, the day's surprise to try, save or skip, three suggestions with "Show other ideas" and a rest-day note after five, and up to three picks with Done, carry to tomorrow, shrink and let go, plus a gentle offer from the third carry (FR-3.d, FR-4.a to FR-4.d). The app quietly notes each day it is opened, on start and on each return to the front, from any place (D-23). The calm choices are recorded as D-27, and T-10 got a note from it. Two new settings keys and no schema change. `npm run check` (173 tests) and `npm run e2e` (22 tests) pass. No new dependencies. Waits on the deploy and the owner's first backup from the phone (day 1); FR-4.e is timed in T-17

- 2026-12-03 — T-19 done: merged into `main` and deployed (run passed, the live `version.json` names the T-19 commit). On the phone the owner exported a backup from Settings, found the file in Downloads, opened it and copied it off the phone (owner-reported). A-9 confirmed, so no share sheet is needed. Real data on the phone can now always be saved; restoring it comes with T-14

- 2026-12-03 — T-19 built on branch `task/t-19-backup`: Settings has an "Export a backup" button that saves every row of every table to one JSON file named with the day, with a format version, the schema version and the export date (FR-10.a, `BackupFile` in `src/data/backup.ts`), and a quiet "Last backup" line. The file is made in the browser and saved as a download, with no network request (tested on desktop Chrome and Pixel 7). `npm run check` (135 tests) and `npm run e2e` (20 tests) pass. No new dependencies. Waits on the owner's check on the phone (A-9) after the deploy

- 2026-12-03 — T-18 done (owner-reported): the app is installed on the Android phone from Chrome's menu. Chrome showed no install banner of its own, and the app opens standalone. The shell opens with airplane mode on, and Settings shows persistent storage as granted (A-4, first check). A-3 confirmed. The weekly review note starts now, and the first review is on 2026-12-10

- 2026-12-03 — T-16 done: `majkel1989/gentle-day` is public after a history check (noreply author only, no email address in any commit), and every push to `main` is checked and deployed to https://majkel1989.github.io/gentle-day/ by a locked-down workflow (D-24: no top-level permissions, four GitHub actions pinned to commit hashes, the `pages` queue, a deploy job that runs no code). The app is built for `/gentle-day/` and each build writes `version.json` with its commit (D-25). The repository allows only GitHub-created actions pinned to full hashes, and the `github-pages` environment only `main`. The first run passed (build 1m4s, deploy 11s), and the live site is installable with `version.json` naming the pushed commit. `npm run check` (124 tests) and `npm run e2e` (18 tests) pass. actions/configure-pages left out. No new dependencies

- 2026-12-03 — Change: a weekly review lets daily use feed the plan (D-26). From T-18 on, the owner keeps a short note on the phone of anything that feels off, and once a week turns it into change requests with `/brief change`. Anything that risks data or stops the app goes in at once. From day 1 on, each review also records a 1 to 5 calm rating, so G-1's measure that matters most shows a trend before the 2-week check. The reviews fall on days 8, 15, 22, 29 and so on, together with the goal checks. Requests describe the app, not the owner's life, because the repository goes public. G-1 and T-18 got dated lines, and Checks a weekly line. No requirement, task order or schema change. Traceability check OK

- 2026-12-03 — Change: a new task T-20 adds an end-to-end upgrade test in a real browser (D-25, new criterion NFR-5.c). It reads the commit that is live from a `version.json` published by each build (added to T-16), rebuilds that commit, saves data with it, serves the new build on the same origin, lets the update take over the way the phone does (D-14), and checks with a T-19 export that every row survived. It also checks the upgrade with the old build still open in a second tab. It runs on every push in the T-16 build job, and nothing deploys if it fails or the live build cannot be found. The order is now T-16, T-18, T-19, T-7, T-20, T-6, and no new schema version ships before T-20 (D-16 changed). New assumption A-10: rebuilding the live commit gives the live app. Traceability check OK

- 2026-12-03 — Change: the T-16 workflow is locked down before it is written, because every push will reach the phone from a public repository (D-24). `permissions: {}` at the top, `contents: read` for the build job, only `pages: write` and `id-token: write` for the deploy job. Every action, GitHub's own included, is pinned to a commit hash with its release as a comment. One workflow-level concurrency group `pages` queues runs without cancelling. Checkout does not keep the token, and the deploy job runs no repository or dependency code. In T-16 the repository's Actions settings allow only GitHub's own actions pinned to hashes, and the `github-pages` environment only `main` (owner's go-ahead). New risk line. Dependabot for actions is Later. Free runners for public repositories confirmed (settles D-19's open point). No requirement change. Traceability check OK

- 2026-12-03 — Change: the app records the days it is opened from T-7 on, instead of from T-13, and the goal clocks start at day 1, the first open recorded on the phone (D-23). G-1 now counts opens on days 1 to 7, and its 2-week check and G-2's 4-week and 6-week windows count from the same day 1, because the install (T-18) now comes while the app is still the empty shell. T-7 calls the existing `recordOpenedDay` at the app level, on start and on each return to the front. T-13 keeps the greeting only. T-17 reads the G-1 measure from the stored days. Until T-11 the measure is read from a backup file. No schema change. Traceability check OK

- 2026-12-03 — Change: a simple backup export moves ahead of the Today page in a new small task T-19 (D-22). It adds an "Export a backup" button in Settings that saves every table to one versioned JSON file (FR-10.a), plus a quiet "Last backup" date line. The order is now T-16, T-18, T-19, T-7, T-6, and T-7 depends on T-19, so real data on the phone can always be saved. T-14 keeps import, upgrades, the safety backup and the weekly hint, and depends on T-19. New assumption A-9: the installed app on Android saves the file where the owner finds it. No requirement or schema change

- 2026-12-03 — Change: the Today page (T-7) moves ahead of the interview (T-6), after T-16 and T-18, because the engine already runs without answers (`NO_PREFERENCES`) and FR-1 lets the interview be skipped (D-21). T-7 now depends on T-3 and T-5, T-6 depends on T-7, and the interview is offered once to an install already in use (FR-1.a changed). No schema change. Traceability check OK

- 2026-12-03 — Change: deploy moves up. T-16 is built next and a new owner task T-18 installs the app on the phone right after it, both before T-6, so every finished task reaches the phone and A-3 and A-4 are tested weeks earlier (D-20). T-17 keeps the first-week trial. Q-5 answered: the repository becomes public in T-16 and Pages serves it from there (D-19)

- 2026-12-03 — T-16 first half: private GitHub repository https://github.com/majkel1989/gentle-day created with the GitHub CLI (2.106.0, installed with winget) and `main` pushed as `origin/main`. The owner chose private instead of public (D-18 supersedes D-13). Before the push, the 7 commits on `main` were rewritten so the author is the GitHub noreply address and the owner's own words and self-description are out of the planning documents; only those 3 documents changed. GitHub Free serves Pages only from public repositories, so the deploy waits on Q-5. `task/t-5-engine` was already merged into `main`

- 2026-11-20 — T-5 done on branch `task/t-5-engine`: a pure suggestion engine in `src/engine/` that picks the daily surprise and refreshable sets of three suggestions, seeded by the date. It honours hidden ideas, drafts and the avoid list, does not repeat a surprise within 30 days, keeps 3 areas in any 7 days, and makes low-energy swaps (FR-3.a, FR-3.b, FR-3.c, FR-1.d, FR-6.c). D-17 records how a day keeps its surprise; A-8 (avoid "kinds" means areas) waits for T-6. `npm run check` (124 tests) passes. No new dependencies

- 2026-11-20 — `task/t-4-library` merged into `main` (fast-forward)
- 2026-11-20 — T-4 done on branch `task/t-4-library`: built-in library of 162 ideas, 18 in each of the nine areas, each with a time, an energy level, a tiny first step and mostly a door (FR-2.a); a shared banned-word list (NFR-6) that T-15 reuses; `IdeaFields.area` now the nine area IDs. The owner reviewed 20 random ideas and reported 5 or fewer dropped (A-2 confirmed). `npm run check` (74 tests) and `npm run e2e` (14 tests) pass. No new dependencies

- 2026-11-20 — `task/t-3-data` merged into `main` (fast-forward)
- 2026-11-20 — T-3 done on branch `task/t-3-data`: Dexie database with a version 1 schema for all ten kinds of owner data, typed repository functions, a persistent-storage request at start with its status in Settings (NFR-5.a), and a migration test harness with a frozen version 1 (NFR-5.b, D-16). `npm run check` (60 tests) and `npm run e2e` (14 tests) pass. dexie 4.4.7 and, for tests, fake-indexeddb 6.2.8 added; `npm audit --omit=dev` reports 0 vulnerabilities

- 2026-11-19 — `task/t-2-shell` merged into `main` (fast-forward)
- 2026-11-19 — T-2 done: installable offline shell with four places (Today, Ideas, Journey, Settings), calm light and dark tokens, reduced motion and a calm update note (D-14, D-15). `npm run check` and `npm run e2e` pass (12 e2e tests on desktop Chrome and Pixel 7). vite-plugin-pwa 2.0.0 and @vite-pwa/assets-generator 2.0.0 added; `npm audit` reports 0 runtime vulnerabilities and moderate dev-only findings in `glob`/`minimatch` through workbox-build
- 2026-11-19 — Node.js updated to 24.22.3 on the owner's machine; jsdom moved from 29 to 31, checks and e2e pass
- 2026-11-19 — T-1 done: Vite React TypeScript scaffold with ESLint, Prettier, Vitest and Playwright; `npm run check` and `npm run e2e` pass. TypeScript stays on 6.0.3, because typescript-eslint does not support 7 (A-5 corrected)
- 2026-11-19 — Profile and Lite plan approved (D-11 constellation, D-12 "Gentle Day", D-13 public repository)
- 2026-11-19 — Idea brief written with the Brief skill
