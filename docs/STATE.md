# Project state

- **Project:** Gentle day planner ("Gentle Day") — a calm, private, installable day planner that suggests small things to try, for one person
- **Track:** Lite · Blueprint method 1
- **Updated:** 2026-12-20

## Now

- **Lifecycle phase:** 8 Operate and evolve (phases 1 to 4 done in one Lite plan; phase 5 setup is optional)
- **Stage:** change
- **Phase:** n/a (Lite)
- **Current task:** none · 27 of 27 tasks done · closing check 2026-12-20: pass
- **Last release:** 1.1.1, 2026-12-18 (tag `v1.1.1`)
- **Next action:** Owner: keep the weekly review (D-26, next on 2026-12-24) and the goal checks on 2026-12-31 (4 weeks, G-2) and 2027-01-14 (6 weeks, G-2); bring anything that feels off with `/brief change <request>`. A task that adds a schema version adds its sample rows to `src/test/sampleRows.ts` and runs `npm run e2e:upgrade` before the push

## Blueprint

| Stage | Status | Document | Approved |
|---|---|---|---|
| start | approved | docs/profile.md | 2026-11-19 |
| plan | approved | docs/blueprint.md | 2026-11-19 |
| setup | not started (optional on Lite; T-1 wrote a short CLAUDE.md with the commands) | CLAUDE.md · .claude/ · docs/engineering.md | — |
| techdoc | approved | docs/technical.md | 2026-12-18 |
| guide | approved | docs/user-guide.md | 2026-12-18 |

Other documents: decisions, assumptions and questions in `docs/blueprint.md` · owner's input `docs/idea-brief.md` (Brief skill; approved Blueprint documents win over it) · owner guide `docs/owner-guide.md` · release notes `CHANGELOG.md` · finished tasks `docs/blueprint-archive.md` · older Recent lines `docs/history.md`

## Waiting on the owner

- Every push to `main` now deploys, so each push still needs your go-ahead. Export a backup on the phone from time to time and copy it off the phone; from T-14 on, Today shows a gentle hint when the last backup is 30 days old. Day 1 of the goal measures was 2026-12-03 (D-23). Export a backup on day 8, 2026-12-10, so the G-1 count over days 1 to 7 can be read. The goal checks fall on 2026-12-10 (1 week), 2026-12-17 (2 weeks, with G-1's calm rating), 2026-12-31 (4 weeks, G-2) and 2027-01-14 (6 weeks, G-2).
- From T-18 on, the weekly review (D-26): keep a short note on the phone of anything that feels off, and once a week turn it into change requests with `/brief change <request>`, one per run. Data at risk or an app that will not open goes to `/brief change` at once. From day 1 on, also rate how calm the week felt, from 1 to 5 (G-1). Day 1 was 2026-12-03, so the reviews fall on days 8, 15, 22, 29 and so on: 2026-12-10, 12-17, 12-24, 12-31 and every 7 days after, together with the goal checks. Each review leaves one line under Recent.

## Recent

- 2026-12-20 — Closing check of T-25, T-26 and T-27: pass, no follow-up tasks. All checks pass on the live commit, the independent review found no failed item, and the owner's checklist is all good. The report is at the end of `docs/blueprint.md`; all 27 finished tasks moved to `docs/blueprint-archive.md`, and older lines of this list to `docs/history.md`
- 2026-12-18 — Two-week check and weekly review (due 2026-12-17, owner-reported): calm rating 4 out of 5 over the two weeks, so G-1's calm measure (4 or higher) is met. With the first-week count from T-17, both owner-read measures of G-1 are met. The wording of "I'm stuck" came up and was changed in 1.1.1 (T-27). Next review 2026-12-24
- 2026-12-18 — Release 1.1.1 at the owner's request: the new "Start here" button (T-27), nothing else. `npm run check` (427 tests), `npm run e2e` (122, 2 skipped) and `npm run e2e:upgrade` (4) pass. No schema change. The tag `v1.1.1` is set after the live app is checked, and its message holds the result
- 2026-12-18 — T-27 done on branch `task/t-27-start-here`, merged into `main` and pushed at the owner's request (released as 1.1.1): the "I'm stuck" button now reads "Start here" ("Zacznij tu") and shows just the smallest step (FR-6.a, D-39, the owner's choice). `npm run check` (427 tests) and `npm run e2e` (122, 2 skipped) pass. No schema change and no new dependencies
- 2026-12-18 — T-26 done and released as 1.1.0, approved by the owner, merged into `main` from `task/t-26-crash-screen` and pushed: a page that cannot be drawn now shows calm words, "Export a backup" and "Reload" in both languages, and the other places keep working (NFR-5.d, D-38). `npm run check` (427 tests), `npm run e2e` (122, 2 skipped) and `npm run e2e:upgrade` (4) pass. No schema change and no new dependencies. The tag `v1.1.0` is set after the live app is checked, and its message holds the result
