# Gentle day planner — profile

Status: approved 2026-11-19 · Updated: 2026-12-03

## In short

A calm, private day planner for its one owner, who wants an easier start on things and to grow in any direction without pressure. Each day it offers a few small, varied things to try (ideas, hobby tasters, personal-development steps, "doors" to new opportunities) and makes starting one easy. It is an installable web app that runs on an Android phone and a desktop browser, keeps every piece of data on the device and costs nothing to run. The owner's input is in `docs/idea-brief.md`. Where this blueprint differs from it, the approved blueprint wins.

## Owner and way of working

- Owner: the project owner, sole user and decision-maker
- Coding experience: experienced (owner said)
- Involvement: reads and writes code (owner said)
- Uses Claude Code through: the desktop app (Code tab) on Windows 10, PowerShell 5.1 as the main shell, Git Bash available (owner's global `CLAUDE.md`)
- Languages: conversation, documents, code, commit messages and on-screen text in English (assumption A-1)
- Commit policy: ask before each commit, never push without asking (owner's global `CLAUDE.md`: "Commit only when I ask")
- Pull requests: off. The GitHub repository `majkel1989/gentle-day` is the `origin` remote since 2026-12-03, private for now (D-18) and public from T-16 (D-19), so the owner can turn this on.
- Engineering conventions (owner's global `CLAUDE.md`): Conventional Commits with a short imperative summary, one logical change per commit. A short-lived branch for non-trivial work, never directly on main. TypeScript strict without `any`. Small single-purpose functions, and comments that explain why. Tests with every behaviour change, and tests, type check and linter run before done. Cross-platform npm scripts. `.gitattributes` with `* text=auto eol=lf`. Formatter, linter, type checking and a test runner from day one. Current stable versions checked from official sources. Where the Blueprint task commit format (`T-n: …`) and Conventional Commits meet, see decision D-10 in `docs/blueprint.md`.
- Constraints: budget $0 a month in total, AI included (owner said 2026-11-19) · deadline none (assumption) · platform: Android phone with Chrome as the main device, plus a current desktop browser on Windows 10 (owner said) · hosting: GitHub Pages (owner said) · privacy: all data stays on the device, no tracking, no analytics (owner said "Phone first, sync later"; idea brief) · accessibility: contrast, font scaling, screen reader labels, keyboard use, reduced motion (idea brief)

## Stakeholders

| Role | Who | Involvement |
|---|---|---|
| Decides scope, money and approvals | the owner | approves every checkpoint |
| Uses the product | the owner, alone | daily, mostly on the phone |
| Operates and maintains it | the owner, an experienced developer, with Claude Code | deploys through GitHub Pages and keeps backups |
| Must be consulted | none: a personal tool with no legal or contractual duties | — |

## Classification

| Dimension | Value | Basis |
|---|---|---|
| Kind of application | Installable web app (PWA), offline-first, no app store | owner said ("Phone and computer", no store) |
| Users and scale | Just the owner, one person | owner said ("Just me") |
| Data sensitivity | Personal, not sensitive: interests, own tasks, what was tried, one-line reflections | idea brief (assumed there, confirmed at this checkpoint) |
| Accounts and roles | None | owner said: one person, no sign-in |
| Money | None | idea brief: a personal tool |
| Outside services | None at run time. GitHub Pages only serves the app's files | owner said ($0 AI, GitHub Pages) |
| Where data lives | IndexedDB in the phone's browser, plus backup files the owner exports | owner said ("Phone first, sync later"); D-4 |
| Expected life | Personal tool for months or years, growing in small steps | idea brief, assumption |
| Starting point | Empty folder apart from `docs/idea-brief.md` | fact: folder listing 2026-11-19 |

## Track

**Lite**: one person, no accounts, no money, nothing sensitive, nothing leaves the device, and about ten capabilities. It would move to Standard if friends or the public used it, if data synced through an online service, or if AI suggestions sent personal answers to a provider.

## What applies

| Area | Depth | Reason, and what is left out |
|---|---|---|
| Product summary and success measures | light | Goals with measures in `docs/blueprint.md`; no separate spec |
| Journeys and requirements | light | Requirements with acceptance criteria in `docs/blueprint.md`; the journeys live in `docs/idea-brief.md` |
| UX and frontend | light | The feel matters a lot here, but one owner can judge it on the device; screen decisions are made task by task, with no separate UX document |
| Architecture and modules | light | A single static front-end app with no backend; the approach section is enough |
| Technology choices | full | Choices verified against current versions, each with a reason |
| Data and integrations | light | One local database with versioned migrations and a backup file; no integrations |
| Security and privacy | light | No accounts, no server, no network calls at run time; the main risk is data loss, not leakage |
| Phases and tasks | light | One list of small tasks, no delivery phases |
| Verification and quality | full | Tests for logic, end-to-end checks for offline use and accessibility, and the owner's trial on the phone |
| Managing without code | light | Ideas, the interview and settings are editable inside the app |
| Engineering standards | light | The owner's global `CLAUDE.md` covers them; `/blueprint setup` is optional |
| Claude Code setup | light | A short project `CLAUDE.md` with the commands, written by the scaffold task or by optional setup |
| Automation | light | One GitHub Actions workflow that checks and deploys |
| Documentation and support | light | README plus an owner guide for editing ideas and backups |
| Deployment and operations | light | Static deploy to GitHub Pages; backups are the owner's export files |
| Estimates and risks | light | Task sizes and the risks worth naming, in `docs/blueprint.md` |
