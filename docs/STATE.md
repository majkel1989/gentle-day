# Project state

- **Project:** Gentle day planner ("Gentle Day") — a calm, private, installable day planner that suggests small things to try, for one person
- **Track:** Lite · Blueprint method 1
- **Updated:** 2026-12-30

## Now

- **Lifecycle phase:** 8 Operate and evolve
- **Stage:** setup
- **Phase:** n/a (Lite)
- **Current task:** none; 27 of 27 tasks done, closing check passed 2026-12-20
- **Last release:** 1.1.1, 2026-12-18 (tag `v1.1.1`)
- **Next action:** Owner: the weekly review (D-26) and the 4-week goal check (G-2), both on 2026-12-31

## Blueprint

| Stage | Status | Document | Approved |
|---|---|---|---|
| start | approved | docs/profile.md | 2026-11-19 |
| plan | approved | docs/blueprint.md | 2026-11-19 |
| setup | approved | CLAUDE.md · .claude/ | 2026-12-24 |
| techdoc | approved | docs/technical.md | 2026-12-18 |
| guide | approved | docs/user-guide.md | 2026-12-18 |

Other documents: decisions, assumptions and questions in `docs/blueprint.md` · owner's input `docs/idea-brief.md` (Brief skill; approved Blueprint documents win over it) · owner guide `docs/owner-guide.md` · release notes `CHANGELOG.md` · finished tasks `docs/blueprint-archive.md` · older Recent lines `docs/history.md`

## Waiting on the owner

- Weekly review (D-26), next on 2026-12-31 and every 7 days after: what felt off, as one `/brief change <request>` each, and how calm the week felt, from 1 to 5 (G-1). Each review leaves one line under Recent.
- Goal checks (G-2) on 2026-12-31 (4 weeks) and 2027-01-14 (6 weeks), counted from day 1, 2026-12-03 (D-23).
- Data at risk or an app that will not open: `/brief change` at once.
- Export a backup on the phone from time to time and copy it off the phone; Today shows a hint when the last one is 30 days old.
- Each push to `main` deploys, so each needs your go-ahead.

## Recent

- 2026-12-24 — Weekly review (D-26, owner-reported): nothing felt off, so no change requests. No calm rating given this week. Next review 2026-12-31
- 2026-12-24 — Setup of the Claude Code workspace, compared with the current Blueprint templates and approved by the owner (D-40): `.claude/settings.json` asks before each push, denies reading secret files and allows the check commands; `CLAUDE.md` says how work starts and imports this board; `.gitignore` covers key files and exported backups. No rule in `CLAUDE.md` contradicted the templates. `npm run check` (427 tests), `npm run e2e` (122, 2 skipped) and `npm run e2e:upgrade` (4) passed before the change, and the app's code did not change
- 2026-12-20 — Closing check of T-25, T-26 and T-27: pass, no follow-up tasks. All checks pass on the live commit, the independent review found no failed item, and the owner's checklist is all good. The report is at the end of `docs/blueprint.md`; all 27 finished tasks moved to `docs/blueprint-archive.md`, and older lines of this list to `docs/history.md`
- 2026-12-18 — Two-week check and weekly review (due 2026-12-17, owner-reported): calm rating 4 out of 5 over the two weeks, so G-1's calm measure (4 or higher) is met. With the first-week count from T-17, both owner-read measures of G-1 are met. The wording of "I'm stuck" came up and was changed in 1.1.1 (T-27). Next review 2026-12-24
- 2026-12-18 — Release 1.1.1 at the owner's request: the new "Start here" button (T-27), nothing else. `npm run check` (427 tests), `npm run e2e` (122, 2 skipped) and `npm run e2e:upgrade` (4) pass. No schema change. The tag `v1.1.1` is set after the live app is checked, and its message holds the result
