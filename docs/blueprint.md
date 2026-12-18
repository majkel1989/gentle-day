# Gentle day planner — blueprint

Status: approved 2026-11-19 · Updated: 2026-12-18 · Track: Lite

## In short

A private, installable web app for one person. Each day it offers a surprise idea and a few small, well-sized things to try, helps them start with a tiny first step, and lets them reflect in one line. A quiet constellation grows from what they try. There are no streaks, no scores, no overdue lists and no nagging. Everything lives on the Android phone, works offline, costs $0 and is served from GitHub Pages. The owner's journeys and the full reasoning behind scope are in `docs/idea-brief.md`. This document is the plan, and it wins where they differ.

## Goals

- **G-1** The owner wants to open it, and it never feels like pressure. How we will know: the app is opened on at least 5 of the first 7 days after installing it. At the 2-week check the owner rates how calm it feels at 4 out of 5 or higher. No screen ever shows a count of missed days or overdue items.
  Changed 2026-12-03: the 7 days are counted from day 1, the first day the installed app on the phone records an open, which is the first day the Today page runs there, not from installing it: the app is now installed in T-18, while it is still the empty shell. The measure reads: the app is opened on at least 5 of days 1 to 7. The 2-week check also counts from day 1 (D-23).
  Changed 2026-12-03: from day 1 on, each weekly review also records how calm the app felt that week, from 1 to 5, so a dip shows a week early and can be traced to what changed. The target is still judged on the rating at the 2-week check. This rating is the measure that matters most, because only daily use can show it (D-26).
- **G-2** The owner tries new things and keeps some. How we will know: within 4 weeks, at least 8 different ideas from at least 3 areas are marked as tried. Within 6 weeks, at least one hobby, habit or opportunity has been tried on 2 or more separate weeks.
  Changed 2026-12-03: the 4 and 6 weeks are counted from day 1, the same day as for G-1, because nothing can be marked as tried before the Today page (D-23).
- **G-3** It is quick to use every day. How we will know: from opening it to having today's choice takes under 2 minutes (timed on the first day), and today is visible in under 2 seconds on the owner's phone.

The measures for G-1 and G-2 are read from the app's local history, through the backup file or a quiet "your journey" view. The app never presents them as targets (A-6). Day 1 for both is the first day the installed app on the phone records an open, from T-7 on; the desktop browser keeps its own data and does not count (D-23).

## Requirements

### FR-1 — Optional short interview
- Statement: The owner can answer about five short questions (interests, usual energy, time usually free, areas to explore, things to avoid) so that suggestions fit them, or skip it entirely.
- Goal: G-1 · Priority: Must
- Acceptance:
  - FR-1.a On first open the interview is offered, and one tap skips it and lands on today.
    Changed 2026-12-03: "first open" means the first open on which the interview exists and has not been offered yet, so an install already in use before T-6 shipped is offered it once too (D-21).
  - FR-1.b Answers given before closing the app halfway are kept, and the interview resumes from the next question.
  - FR-1.c The interview can be retaken or edited later from settings, and the new answers change the next suggestions.
  - FR-1.d Areas or kinds of ideas marked "avoid" are never suggested.
- Edge and failure cases: every question skipped; all areas chosen; nothing chosen.

### FR-2 — Idea library
- Statement: The app ships with a library of small ideas the owner can browse, filter, save, hide, edit and add to.
- Goal: G-2 · Priority: Must
- Acceptance:
  - FR-2.a The built-in library holds at least 150 ideas across at least 9 areas (body, mind, creativity, learning, skills, nature, home, gentle social steps, career and opportunities), and each has a title, an area, a rough time, an energy level (low, medium, high), a tiny first step and an optional "door" (what it could lead to).
  - FR-2.b The owner can filter the library by area, energy and time, and save an idea for later.
  - FR-2.c The owner can hide an idea for good, and a hidden idea never appears in suggestions again until unhidden.
  - FR-2.d The owner can add their own idea, and a half-filled one is kept as a draft that is not suggested.
  - FR-2.e The owner can edit any idea, built-in ones included. Edits survive an app update that ships a new library version.
- Edge and failure cases: a duplicate title; a very long text; every idea in an area hidden.

### FR-3 — Daily surprise card
- Statement: Each day one idea, hobby taster or door is offered as a surprise, to try, save or skip without guilt.
- Goal: G-1, G-2 · Priority: Must
- Acceptance:
  - FR-3.a The same surprise is shown all day, and a new one appears on the next calendar day in the phone's time zone.
  - FR-3.b The surprise respects the interview (FR-1.d), hidden ideas and drafts, and is not repeated within 30 days while unseen ideas remain.
  - FR-3.c Over any 7 days, the surprises come from at least 3 different areas.
  - FR-3.d Try, save and skip are each one tap, and skipping shows no warning or count.
- Edge and failure cases: the device clock changes or crosses midnight while open; fewer eligible ideas than days.

### FR-4 — Today page
- Statement: Today shows the surprise card and a few suggestions, and holds up to three small things the owner picked from suggestions or their own, with no overdue pile.
- Goal: G-1, G-3 · Priority: Must
- Acceptance:
  - FR-4.a The owner can pick up to three things for today. A fourth is refused, with a kind note, until one is removed.
  - FR-4.b The owner can ask for other suggestions. After five refreshes in a day, the app adds a warm note that a rest day is fine too.
  - FR-4.c Each picked thing can be marked done, and an unfinished one can be carried to tomorrow, shrunk to its tiny first step, or let go, each in one or two taps.
  - FR-4.d An item carried over three times gets a gentle offer to shrink, park or let it go. No screen ever shows overdue items, day counts or red warning colours.
  - FR-4.e Today opens directly when the app starts, and seeing it and choosing something takes under 2 minutes for the owner.
- Edge and failure cases: nothing picked; the day ends with items open; the app is not opened for a week.

### FR-5 — Own tasks and small routines
- Statement: The owner can add their own one-off tasks and small routines that repeat on chosen weekdays, alongside the suggestions.
- Goal: G-1 · Priority: Should
- Acceptance:
  - FR-5.a A one-off task can be added for today or a later date, and appears on that day's today page.
  - FR-5.b A routine repeats on chosen weekdays, and a missed day does not pile up: only today's occurrence is shown.
  - FR-5.c Tasks and routines can be edited, paused and deleted.
- Edge and failure cases: a routine with no weekdays; a date in the past.

### FR-6 — Help when stuck
- Statement: When the owner is putting something off, the app helps them start with the smallest step, and offers lighter options on low-energy days.
- Goal: G-1, G-2 · Priority: Must
- Acceptance:
  - FR-6.a "I'm stuck" on any item shows its tiny first step. For an own task without one, it asks the owner for "the smallest thing you could do in two minutes" and saves it.
    Changed 2026-12-18 (D-39): the button reads "Start here" (Polish "Zacznij tu") instead of "I'm stuck" ("Trudno mi zacząć"), and what it opens shows the step alone.
  - FR-6.b A "just five minutes" start runs a visible timer, and when it ends the owner can stop with a kind note or keep going. Stopping counts as having tried.
  - FR-6.c Setting today's energy to low replaces suggestions with low-energy ideas of a similar area where they exist.
- Edge and failure cases: the timer runs while the phone sleeps or the app is closed; no low-energy idea in that area.

### FR-7 — Quiet growth picture
- Statement: A night-sky constellation grows a little each time something is tried: each tried idea becomes a star. It never fades or resets.
- Goal: G-1, G-2 · Priority: Should
- Acceptance:
  - FR-7.a Each tried idea adds a star whose colour and shape depend on the idea's area, and stars of an area gather into their own constellation, so variety shows as variety.
  - FR-7.b Missed days change nothing in the sky, and no star is ever removed or dimmed.
  - FR-7.c The picture is the same after a backup is restored on another device.
  - FR-7.d It respects "reduce motion", and has a text description for screen readers ("12 stars in 5 constellations").
- Edge and failure cases: zero tried items; several hundred tried items.

### FR-8 — Gentle in-app greeting
- Statement: The app greets the owner warmly when opened, according to the time of day, and welcomes them back after a gap without mentioning it as a gap.
- Goal: G-1 · Priority: Must
- Acceptance:
  - FR-8.a The greeting varies with morning, afternoon and evening, and is not the same on two days in a row.
  - FR-8.b After a gap of any length, the greeting is a plain welcome with no number of days and no catching-up list.
  - FR-8.c The app sends no notifications in the first version (D-6).
- Edge and failure cases: first ever open; opened just after midnight.

### FR-9 — Tiny reflection and calm history
- Statement: In the evening the owner can answer a one-line question, and can look back calmly at what they tried, saved and enjoyed.
- Goal: G-2 · Priority: Must
- Acceptance:
  - FR-9.a From the late afternoon on, today offers one optional reflection question that varies from day to day. Leaving it empty is fine and shows nothing.
  - FR-9.b The history lists past days with what was tried and the reflection, newest first, without counts of what was not done.
  - FR-9.c A reflection can be edited or deleted.
- Edge and failure cases: a very long reflection; a day with no activity is not shown as empty.

### FR-10 — Backup export and import
- Statement: The owner can export all their data to a file and import it on the same or another device.
- Goal: G-1 · Priority: Must
- Acceptance:
  - FR-10.a Export saves one readable JSON file with a format version and every piece of the owner's data.
  - FR-10.b Importing that file on an empty device restores the same state (today, history, library edits, picture, interview).
  - FR-10.c A damaged file, a file from a newer version, or a file that is not a backup is refused with a clear message and changes nothing.
  - FR-10.d A file from an older version is upgraded on import.
  - FR-10.e If no backup was made in the last 30 days, a gentle hint appears at most once a week and can be dismissed.
- Edge and failure cases: importing onto a device that already has data (asks to replace, after an automatic backup of the current data); a huge file.

### FR-11 — Polish and English
- Statement: The owner can use the whole app in Polish or in English: every screen, every message and every built-in idea.
- Goal: G-1 · Priority: Must
- Acceptance:
  - FR-11.a On an install with no language chosen, the app opens in Polish when the device's preferred language is Polish, and in English otherwise, including any third language. The first screen appears in that language, with no flash of the other.
  - FR-11.b Settings offers Polish and English. A choice applies at once on every place, keeps everything on screen as it was (today's picks, a running five minutes, an unfinished interview, a form being filled in), and is kept across restarts, updates and backups.
  - FR-11.c In Polish, all on-screen text is Polish: the greeting, the surprise, suggestions and notes on Today, the Ideas place with every built-in idea, its area, energy and time, Journey with the night sky's text description, the interview, own tasks and routines, Settings and its backup messages, and the update note. Dates and plural forms follow Polish rules (for example "18 grudnia 2026"), and screen readers are told the page is in Polish.
  - FR-11.d Text the owner wrote stays exactly as typed in either language: own ideas, own tasks, reflections and the fields they changed in a built-in idea. Saved, hidden, picked and tried ideas are the same in both languages.
  - FR-11.e Polish addresses the owner without gendered forms.
- Edge and failure cases: a device language that is neither Polish nor English; switching mid-day; longer Polish words on a Pixel 7-sized screen and with a large font size; a backup made in one language and restored in the other; a built-in idea edited in one language and read in the other.
- Added 2026-12-18 (D-36): brought forward from Later at the owner's request; it changes the on-screen part of A-1.

### NFR-1 — Installable and offline
- Statement: The app installs to the home screen on Android Chrome and is fully usable offline after the first load, on the phone and in a desktop browser.
- Goal: G-3 · Priority: Must
- Acceptance:
  - NFR-1.a Chrome on Android offers to install it, and it opens standalone from the home screen.
  - NFR-1.b With the network off, every feature works after the first load.
  - NFR-1.c A new version is picked up on a later open without losing data. The owner is told calmly that it was updated.

### NFR-2 — Private by design
- Statement: Nothing the owner enters leaves the device, except a backup file the owner exports.
- Goal: G-1 · Priority: Must
- Acceptance:
  - NFR-2.a After the app files load, using every feature makes no network request (checked in an end-to-end test).
  - NFR-2.b There is no analytics, tracking or third-party script, and no fonts or assets are loaded from other hosts.

### NFR-3 — Accessible and comfortable
- Statement: Everyone, including the owner on a tired day, can read and use it comfortably.
- Goal: G-1 · Priority: Must
- Acceptance:
  - NFR-3.a Automated accessibility checks of each main screen report no serious or critical issues, and text contrast meets WCAG 2.2 AA in light and dark appearance.
  - NFR-3.b Text follows the phone's font size, and every control has a label and is reachable by keyboard on the computer.
  - NFR-3.c With "reduce motion" on, nothing animates beyond a simple fade.
  - Changed 2026-12-18 (D-36): NFR-3.a and NFR-3.b hold in Polish as well as in English.

### NFR-4 — Fast on the phone
- Statement: Today is visible quickly on an ordinary phone.
- Goal: G-3 · Priority: Must
- Acceptance:
  - NFR-4.a From tapping the home-screen icon, today is visible in under 2 seconds on the owner's phone, measured on the device.

### NFR-5 — Data is never lost by the app
- Statement: Updates and storage policies do not lose the owner's data.
- Goal: G-1 · Priority: Must
- Acceptance:
  - NFR-5.a The app asks the browser for persistent storage, and settings shows whether it was granted.
  - NFR-5.b Every database schema change has a migration with a test that upgrades data from the previous version without loss.
  - NFR-5.c Updating from the build that is live to a new build keeps every stored row. This is checked in a real browser before each deploy, from data saved by the live build on the same origin. Added 2026-12-03 (D-25): the NFR-5.b tests use a simulated database, and until T-14 a backup can be saved but not restored.
  - NFR-5.d When a page cannot be drawn, the app says so calmly in its place and offers an export of all data and a reload, and the other places stay within reach. Added 2026-12-18 (D-38).

### NFR-6 — Calm language and no pressure
- Statement: Wording and visuals never pressure, shame or count failures, and make no health or therapy claims.
- Goal: G-1 · Priority: Must
- Acceptance:
  - NFR-6.a An automated check fails if on-screen text contains words from a banned list (for example "overdue", "missed", "streak", "failed", "behind", "you should").
  - NFR-6.b Unfinished items never use red or warning colours or icons.
  - NFR-6.c No on-screen text promises health, mental-health or therapeutic benefits.
  - Changed 2026-12-18 (D-36): NFR-6.a to NFR-6.c hold in every language the app offers. NFR-6.a checks each language's text against that language's own banned list, and the Polish list includes the inflected forms of each word.

## Not doing

- Streaks, points, levels, leaderboards and "you missed X days": they create the pressure this app exists to avoid.
- Hour-by-hour scheduling and time blocking: it is a light daily plan, not a calendar.
- Notifications and outside reminders in the first version: an installed web app cannot schedule them without a server (D-6). Kept for later.
- Accounts, sign-in, sync, sharing and social features: one person, phone first.
- AI-generated suggestions in the first version: $0 budget (D-5). Kept for later.
- An app-store app, analytics, ads and tracking.
- Therapy, coaching or medical advice.

Later, each with what brings it in: AI "inspire me" with a hard monthly cap (a budget above $0). A daily push or calendar reminder (the in-app greeting proves too weak, Q-4). Sync between phone and computer (the owner misses it, accepting an online service). Gentle multi-week hobby paths (single ideas feel too scattered). A weekly look back (a few weeks of history exist). A calendar link. More interface languages. Changed 2026-12-18: Polish was brought in as FR-11 (D-36); further languages stay here, and adding one is meant to need only its text.

## Approach

One static front-end application with no backend. It is written in TypeScript (strict) with React, built with Vite, and made installable and offline-capable with vite-plugin-pwa (Workbox). All data is kept in the browser's IndexedDB through Dexie, with a versioned schema and tested migrations. The app asks for persistent storage, and the owner's backup file is the safety net. The idea library is a typed data module bundled with the app and validated by a test. Library updates are merged with the owner's edits, which are stored separately. Suggestions come from a pure, deterministic engine, a set of plain functions with no I/O: it takes the date, the interview, the history, today's energy and the library, and returns the surprise and the suggestions. It is seeded by the date, so a day's surprise is stable and easy to test. The constellation is an SVG drawn from the list of tried ideas, so it can never fade and restores exactly from a backup. GitHub Actions runs the checks and publishes the built files to GitHub Pages.

Versions checked 2026-11-19 on the npm registry ("latest" tag), and Node.js on nodejs.org: Vite 8.3.8, React 19.3.1, TypeScript 7.0.2, vite-plugin-pwa 2.0.0 (Workbox 7.4), Dexie 4.4.7, Vitest 5.1.1, Playwright 1.65.1, ESLint 10.15.0, Prettier 3.10.1. Node.js 24 LTS is installed on the owner's machine (v24.14.1), and 26 is also an LTS line. Support status of each package was not checked beyond the release tag (unverified), and TypeScript 7 compatibility with the lint tooling is unverified (A-5). The scaffold task confirms the set before anything else is built. T-1 result (2026-11-19): TypeScript falls back to 6.0.3, because typescript-eslint does not support 7 yet (A-5). Node.js is now 24.22.3, which jsdom 31 needs (24.15 or newer). The rest of the set works as listed. ESLint uses typescript-eslint 8.73.0 with its strict type-checked rules.

How it is built: Prettier formats and ESLint (with the TypeScript and React rules) lints. `tsc` type-checks in strict mode. Vitest with Testing Library runs unit and component tests, and Playwright runs end-to-end tests for the main journeys, offline use, no network calls and accessibility checks. Every checkable acceptance item gets a test whose name includes its ID, such as `FR-3.a`. Scripts are cross-platform npm scripts, with no bash-only commands.

## Risks

- Data loss: the phone is lost or the browser clears storage. Reduced by persistent storage (NFR-5.a), the backup hint (FR-10.e) and import that changes nothing on error (FR-10.c).
- Early use on the phone (T-18, D-20) before backups exist (T-14): if the browser clears storage, that data is gone. Reduced by persistent storage (NFR-5.a) and tested migrations (D-16). Accepted because little data exists that early. Changed 2026-12-03 (D-22): real data first reaches the phone with the Today page (T-7), and an export (T-19) is live before it, so from then on the owner can save a backup file. Until T-14 the file can be saved but not yet restored. It is kept for T-14's import, which reads it and upgrades it. A file left only in the phone's Downloads does not survive a lost phone, so the owner copies it off the phone (A-9). Changed 2026-12-03 (D-25): because nothing can be restored until T-14, a bad update would lose data for good. From T-20 on, every deploy first passes an upgrade test in a real browser from the live build (NFR-5.c), and no new schema version ships before T-20.
- Suggestions feel repetitive or dull, so the daily pull fades. Reduced by at least 150 varied ideas, the variety rules (FR-3.b, FR-3.c), the owner's own ideas, and a review of the library by the owner (A-2).
- Without a reminder, the habit of opening it does not form (G-1). Reduced by the warm greeting and by placing the app on the home screen. The first-week trial measures it, and Q-4 brings back an outside reminder if needed.
- A compromised deploy pipeline puts hostile code on the phone. Every push to `main` deploys (D-20), the service worker installs each new build by itself (D-14), and any script served from the app's origin can read all of its stored data and send it away, which would break NFR-2. Reduced by a locked-down workflow: least-privilege permissions per job, every action pinned to a commit hash, dependency code kept away from the deploy token, deploys that cannot overtake each other, and repository settings that allow only GitHub's own actions (D-24). Added 2026-12-03.
- A very new toolchain (TypeScript 7, Vite 8, ESLint 10) has rough edges. Reduced by checking the set in the scaffold task and falling back to the newest compatible versions (A-5).

## Decisions, assumptions, questions

- **D-1** Lite track (Recommended): one person, no accounts or money, nothing sensitive, nothing leaves the device. Raise to Standard if others use it, data syncs online, or AI receives personal answers. State: accepted 2026-11-19.
- **D-2** An installable web app for Android Chrome and a desktop browser, with no app store (Owner decides): the owner chose "Phone and computer" and Android. State: accepted 2026-11-19.
- **D-3** React with TypeScript strict and Vite, made installable with vite-plugin-pwa (Owner decides on React, the rest Recommended). Why: the owner picked React, the most widely used and supported option. Vite is the standard build tool for it, and vite-plugin-pwa supports Vite 8. Alternatives: Svelte (smaller, smaller ecosystem). Sources: npm registry, checked 2026-11-19. State: accepted 2026-11-19.
- **D-4** All data in IndexedDB through Dexie, on the device only, with persistent storage requested and versioned migrations (Recommended). Why: single user, small data, works offline, nothing to run. Alternatives: localStorage (too small and synchronous), a server database (against the privacy and budget constraints). Consequences: no sync, so backups are files. Revisit when sync is wanted. State: accepted 2026-11-19.
- **D-5** Suggestions from a bundled library and a deterministic engine, with no AI in the first version (Owner decides): the owner set $0 for AI on 2026-11-19. State: accepted 2026-11-19.
- **D-6** Reminders only inside the app, as a gentle greeting, with no notifications (Owner decides). Why: an installed web app cannot show a notification at a fixed time while closed without a server. Chrome discontinued Notification Triggers, and Periodic Background Sync fires when the browser decides (https://developer.chrome.com/docs/web-platform/notification-triggers, https://developer.mozilla.org/en-US/docs/Web/API/Web_Periodic_Background_Synchronization_API, checked 2026-11-19). The owner chose this over a calendar event or a free scheduled push. State: accepted 2026-11-19.
- **D-7** Hosting on GitHub Pages through a GitHub Actions workflow, $0 a month (Owner decides): the owner chose GitHub Pages and $0 in total. The limits are 1 GB per site and a soft 100 GB a month of bandwidth (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits, checked 2026-11-19). State: accepted 2026-11-19.
- **D-8** Vitest with Testing Library for logic and components, and Playwright for end-to-end, offline, network and accessibility checks (Recommended). Why: Vitest shares Vite's configuration, and Playwright can emulate offline use and a phone viewport. State: accepted 2026-11-19.
- **D-9** Phone first with no sync, and a JSON backup file for moving and safety (Owner decides): the owner chose "Phone first, sync later". State: accepted 2026-11-19.
- **D-10** Commits follow Conventional Commits with the task ID in the summary, for example `feat: T-4 add idea library`, and blueprint changes use `docs: blueprint …`. The owner is asked before each commit, and a short-lived branch is used for each task (Recommended). Why: it keeps the owner's convention and Blueprint's traceability by task ID. State: accepted 2026-11-19.
- **D-11** The growth picture is a night-sky constellation: each tried idea becomes a star, and each area forms its own constellation (Owner decides). State: accepted 2026-11-19.
- **D-12** The app is called "Gentle Day" on the home screen and in the manifest (Owner decides). State: accepted 2026-11-19.
- **D-13** The GitHub repository is public, holding only code and the idea library and never personal data, so free GitHub Pages works (Owner decides). State: superseded 2026-12-03 by D-18.
- **D-14** A new version waits and takes over only while the app is in the background, and the first open of a new build shows a calm note (Recommended). How: vite-plugin-pwa in prompt mode with no prompt; the page reloads into the new version on the next `visibilitychange` to hidden, or the new version starts on the next cold open. The last build seen is a marker in localStorage, because it describes the app, not the owner's data, and is read before the first render. Why: an automatic reload could interrupt the owner mid-use (NFR-1.c, G-1). Alternatives: autoUpdate (reloads soon after opening), an "update now" prompt (asks for a decision the owner does not need to make). State: accepted 2026-11-19 (T-2).
- **D-15** The four places (Today, Ideas, Journey, Settings) live in the address hash (`#/ideas`), with no router library (Recommended). Why: the phone's back button moves between places, a reload stays put, and hash addresses need no server rewrite on GitHub Pages. Revisit if places need nested routes. State: accepted 2026-11-19 (T-2).
- **D-16** The database schema is a list of versions (`src/data/schema.ts`), and every change is a new version with an upgrade function and a test built on the migration harness (`src/test/migrationHarness.ts`); a released version is never edited (Recommended). Why: it makes NFR-5.b a habit that the tests enforce: a test freezes version 1 as released and upgrades it to the current schema. Also: records carry only days, never timestamps, except the backup settings, because no requirement needs more; idea `area` stays a plain string until T-4 fixes the nine areas; the data layer is tested in Vitest with `fake-indexeddb` 6.2.8 (Apache-2.0, dev only), and Dexie 4.4.7 is the runtime dependency. Alternatives: Dexie's own table classes as the repository (no place for rules such as drafts and merged edits). State: accepted 2026-11-20 (T-3). Changed 2026-12-03 (D-25): a new schema version also needs T-20 done, and it adds its sample rows to the shared fixture that both the migration tests and the browser upgrade test seed from.
- **D-17** The suggestion engine (`src/engine/`) is pure functions over the day, the ideas, the interview's `Preferences`, the hidden ideas and today's energy (Recommended). A day keeps its surprise: the app stores a short record of the surprises shown (day, idea, area; the last 30 days), the engine returns the stored one for a day while it is still eligible, and otherwise chooses a new one seeded by the date. A new surprise skips ideas shown in the last 30 days (or, when all were, takes the one shown longest ago), and skips the areas of the two surprises before it in the last week, so any 7 days hold at least 3 areas. Suggestions are sets of 3 from different areas, one set per refresh, read from the day's seeded order. Today's surprise and picked ideas are stepped over, so picking one leaves the other two in place. Interview answers lean the order rather than filter it: areas to explore come up 3 times as often, and ideas above the usual energy or the free time come up 0.4 times as often. Only the avoid list and hidden ideas filter. On a low-energy day each suggestion that is not low is swapped for a low-energy idea of the same area, else of another area, else kept; the surprise does not change (FR-6.c). Why: a stored record keeps the surprise the same all day when the clock changes or the owner edits ideas, which date seeding alone cannot promise, and it stays testable without a database. Consequences: T-7 stores the record (a settings key needs no migration) and reads the day again when the app comes back after midnight; T-6 turns its answers into `Preferences`. Alternatives: recomputing past surprises from the date alone (changes when the ideas change), a weekly area quota (more state, the same result). State: accepted 2026-11-20 (T-5).
- **D-18** The GitHub repository `majkel1989/gentle-day` is private (Owner decides, changing D-13 on 2026-12-03). Before the first push the history of `main` was rewritten once: every commit has the GitHub noreply address as its author, and the owner's own words and self-description were taken out of the planning documents, so the repository could still be made public later without a force-push. This clone uses the noreply address for new commits. Consequence: GitHub Free publishes Pages only from public repositories ("GitHub Pages in public repositories" under GitHub Free; Pages in private repositories starts at GitHub Pro, https://docs.github.com/en/get-started/learning-about-github/githubs-plans, checked 2026-12-03), so the deploy in T-16 waits on Q-5. State: accepted 2026-12-03; the private repository superseded the same day by D-19 (the history rewrite stands).
- **D-19** The repository `majkel1989/gentle-day` becomes public in T-16, and GitHub Pages serves the app from it through a GitHub Actions workflow at https://majkel1989.github.io/gentle-day/ (Owner decides: Q-5, option (b), answered 2026-12-03). Why: the simplest way to serve the app for $0 (D-7). D-18 rewrote the history for exactly this, so no force-push is needed. Alternatives: only the built files in a second, public repository (keeps the source private, but adds a repository and a deploy key), GitHub Pro (about $4 a month, against the budget), another free host (changes D-7, adds an account and another origin). Consequences: the source, the idea library and the planning documents are public, so, as with D-13, the repository never holds personal data, and T-16 checks the history before the switch. GitHub-hosted Actions runners are free for public repositories (not checked this session; T-16 confirms it in GitHub's billing documentation). Every Pages site of the account shares the origin `majkel1989.github.io`, so another Pages site published under the same account could read the app's stored data. Moving between project sites of the account keeps the data; another host would not. State: accepted 2026-12-03.
- **D-20** T-16 (deploy) is built next, then the owner installs the app on the phone in a new task T-18, both before T-6. T-17 keeps the first-week trial at the end (Owner decides on the order, asked 2026-12-03; splitting T-18 from T-17 was Recommended and chosen by the owner). Why: every finished task reaches the phone, because the workflow deploys each push to `main` and each push is asked for as usual. A-3 and A-4 get tested weeks earlier. Consequences: from T-18 on, the phone holds real data before backups exist (T-14). Migrations (D-16) protect it across updates, but until T-14 early data could be lost if the browser clears it. The calm update note (D-14) shows after each deploy. T-16 and T-18 are placed before T-6 in the task list, so the build stage picks them first. State: accepted 2026-12-03.
- **D-21** The Today page (T-7) is built before the interview (T-6), after the deploy and the install: the order is T-16, T-18, T-7, T-6 (Owner decides on the order, asked 2026-12-03; keeping D-20's deploy and install first was Recommended and chosen by the owner). Why: FR-1 lets the owner skip the interview entirely, and the engine already works without answers (`NO_PREFERENCES` in `src/engine/ideas.ts`), so Today needs only T-5 and the data layer (T-3), both done. The app becomes something to open each day one task sooner, which is what G-1 measures, and with D-20 each push brings it to the phone. Consequences: until T-6, suggestions are not leaned by interests, usual energy or free time, and no area is avoided. T-6 now depends on T-7, so skipping the interview lands on the real Today page. By the time T-6 ships the installed app has been opened before, so the interview is offered once on the first open where it exists and has not been offered yet, not only on the very first open (FR-1.a, changed; Recommended and chosen by the owner). No schema change: interview answers already have a table (T-3), and whether the offer was made is a settings key. Alternatives: Today before the deploy (the phone checks of A-3 and A-4 wait one more task), keeping T-6 first, offering the interview to an existing install only from Settings. State: accepted 2026-12-03.
- **D-22** The export half of the backup moves into a new small task T-19, built right after the install and before the Today page: the order is T-16, T-18, T-19, T-7, T-6. T-7 depends on T-19 (Owner decides on scope and order, asked 2026-12-03; export only, before T-7, was Recommended and chosen by the owner). T-19 adds an "Export a backup" button in Settings that saves every table to one versioned JSON file (FR-10.a), and a quiet "Last backup" date line next to it, read from the existing `lastBackupAt` setting (Recommended and chosen by the owner). T-14 keeps import, validation, upgrades, the safety backup before replacing data and the weekly hint (FR-10.b to FR-10.e). Why: data loss is the first risk, and with D-20 every push reaches the phone. The first real data arrives with T-7, so an export that is already live leaves no window with no safety net. T-14 waited on T-11 only for screens, not for data: schema version 1 already has all ten tables (T-3), so the export can copy every table, whichever screens write to them. How: the file records a backup format version, the database schema version and the export date, so T-14's import can upgrade an early file with the same migrations (D-16, FR-10.d). The export reads every table of the current schema in one read transaction, so a table added later is included without a code change. The file is built in the browser and saved as a download; nothing is sent anywhere (NFR-2). Consequences: Today and the interview each move back by one small task. Until T-14 a file can be saved but not restored, so its completeness rests on T-19's tests, and the first real restore is T-14's round trip. The weekly hint (FR-10.e) still waits for T-14, so until then the date line and the owner's habit are the only reminders. Alternatives: the whole of T-14 before T-7 (restores at once, but a medium deep-tier task delays Today more), export right after T-7 (a few days of real use with no backup), not now (rely on persistent storage alone). State: accepted 2026-12-03.
- **D-23** The app records the days it is opened from T-7 on, not from T-13. Every goal measure counts from one day 1: the first day the installed app on the phone records an open, which is the first day the Today page runs there (Owner decides, asked 2026-12-03; day 1 as the first recorded open, and one day 1 for G-1 and G-2, were Recommended and chosen by the owner). Why: with D-20 the app is installed in T-18 while it is still the empty shell, so G-1's "first 7 days after installing" would measure a week with nothing to use. T-13, which was to record opens, comes several tasks after T-7, so the first real week would not be recorded at all. Day 1 comes from the data alone. The first open after a deploy may still run the previous build (D-14), so counting from the deploy date would count days on which the owner could not yet see Today. How: T-7 calls `recordOpenedDay` (`src/data/journey.ts`; the `openedDays` table is in schema version 1) at the app level, not inside the Today page, so an open that lands on any place counts. It runs when the app starts while visible and whenever the app comes back to the front, in the same place that reads the day key again (D-17), so an open after midnight counts for the new day. A failed write is logged for developers and never shown to the owner. Nothing about opened days appears on screen (G-1, NFR-6). Until the journey view (T-11) exists, the measure is read from a backup file, which holds every table (T-19, A-6). Consequences: G-1's first week measures Today alone, before the interview, the greeting and the reflection, which makes it an early, honest signal. T-13 keeps the greeting and may read opened days, but no longer records them. T-17 records the G-1 measure from the days stored since day 1 instead of from a week of its own. The 1, 2, 4 and 6-week checks count from day 1. Only the phone counts, because the desktop browser keeps its own data. No schema change. Alternatives: recording from T-19 on, with a separate marker for when Today arrived (more state, and opens of the shell say nothing about G-1); day 1 as T-7's deploy date (noted by hand, and days before the first open count as not opened); leaving the recording in T-13 (the first real week is lost). State: accepted 2026-12-03.
- **D-24** The T-16 workflow is locked down, because from T-16 on every push to `main` reaches the phone from a public repository, and code served from the app's origin can read all of the owner's data (Owner decides: the owner asked for least privilege, pinning and a concurrency group on 2026-12-03; pinning every action, the workflow-level queue and the three extras below were Recommended and chosen by the owner). How:
  - Permissions: `permissions: {}` at the top of the workflow, so a job gets only what it lists. The build job gets `contents: read`. The deploy job gets `pages: write` and `id-token: write` and nothing else; it checks nothing out.
  - Pinning: every action, GitHub's own included, is pinned to a full-length commit hash with its release as a comment on the same line, such as `# v7.0.1`, and each hash is looked up from the tag in the action's own repository, not a fork. Latest releases on 2026-12-03: actions/checkout v7.0.1, actions/setup-node v7.2.0, actions/configure-pages v6.0.0, actions/upload-pages-artifact v5.0.0, actions/deploy-pages v5.0.1 (each repository's releases page). The build uses the current release and records it.
  - Order: one concurrency group, `pages`, at workflow level with `cancel-in-progress: false`, as in GitHub's Pages starter workflow. A running deploy always finishes. A group holds at most one running and one pending run, and a newer pending run cancels the older pending one, so the runs in between are skipped and the newest push deploys last. Runs never overlap, so an older push cannot deploy after a newer one.
  - Token off the disk: `actions/checkout` runs with `persist-credentials: false`, so the token is not kept where npm install scripts could read it.
  - The deploy job runs no repository or dependency code: `npm ci`, the checks, `npm run e2e` and the build stay in the build job, which uploads the built files with actions/upload-pages-artifact. The deploy job only runs actions/deploy-pages on that upload, in the `github-pages` environment.
  - Repository settings (owner's go-ahead in T-16): Actions allow only actions created by GitHub, and require actions pinned to a full-length commit hash. The `github-pages` environment allows deployments from `main` only.
  Why: least privilege limits what a bad dependency or a moved tag can do, a hash cannot be moved the way a tag can, and the queue keeps the phone on the newest build. Sources, checked 2026-12-03: concurrency https://docs.github.com/en/actions/using-jobs/using-concurrency and the starter workflow https://raw.githubusercontent.com/actions/starter-workflows/main/pages/static.yml ("do NOT cancel in-progress runs as we want to allow these production deployments to complete"); permissions https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax and https://github.com/actions/deploy-pages; pinning https://docs.github.com/en/actions/reference/security/secure-use; the SHA-pinning policy https://github.blog/changelog/2025-08-15-github-actions-policy-now-supports-blocking-and-sha-pinning-actions/ and https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository; `persist-credentials` https://github.com/actions/checkout; the `github-pages` environment https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site. Standard GitHub-hosted runners are free for public repositories (https://docs.github.com/en/billing/concepts/product-billing/github-actions, checked 2026-12-03), which settles the open point in D-19. Unverified: that the SHA-pinning and "created by GitHub" settings are offered on a personal-account repository on GitHub Free (the documentation names no plan), and which deployment-branch rule the workflow-created `github-pages` environment starts with. T-16 checks both in the live settings. If a setting is missing, the pinned hashes in the file still hold, and the gap is recorded. Alternatives: pinning only third-party actions (pins nothing today, since all five are GitHub's own); a concurrency group on the deploy job only (checks run side by side, but an older push whose checks finish last could deploy after a newer one); cancelling the running run (fastest, but cuts a Pages deploy short). Later: Dependabot for the pinned actions. It updates the hash and the comment on the same line, but the workflow runs only on pushes to `main`, so its pull requests would land untested and deploy when merged; revisit with a checks-only pull-request trigger. Consequences: updating an action is a manual step until then. A new push's checks wait for the running deploy. State: accepted 2026-12-03. T-16 result (2026-12-03): both Actions settings are offered on this personal GitHub Free repository and are set. The workflow-created `github-pages` environment already allowed only `main`. The workflow uses four actions, not five: actions/configure-pages is left out (Recommended), because the base path is fixed in `vite.config.ts` and the action would need `pages: read` in the build job.
- **D-25** A new task, T-20, adds an upgrade test that runs in a real browser, from the build that is live to the new build. It runs on every push, before the deploy (NFR-5.c). T-20 is built after T-7 and before T-6, and no new schema version ships before T-20 is done (Owner decides on placement, where it runs and which build counts as the previous one, asked 2026-12-03; after T-7, every push in CI and the live build were Recommended and chosen by the owner). How:
  - The previous build is the one that is live. From T-16 on, every build writes a small `version.json` next to the app with the commit it was built from. The app never reads it (NFR-2). Before testing, the test reads `version.json` from https://majkel1989.github.io/gentle-day/. It fetches that one commit without a token, because the repository is public. It builds the commit in a temporary git worktree with that commit's own lock file (`npm ci`, `npm run build`). If any step fails, the test fails and says why. Nothing deploys.
  - One origin, as on the phone. A small Node server, with no new dependency, serves `/gentle-day/` on one local port. It serves the previous build first and the new build after a switch, because IndexedDB is kept per origin.
  - Data is saved by the previous build. On desktop Chrome and Pixel 7 in Playwright, the previous build is opened and every table of its schema gets rows. Rows go in through the Today page where it writes them, and directly into IndexedDB in the browser for the rest. They come from one shared fixture of sample rows for each released schema version, which the migration tests in `src/data/` also use. The test also records the place being viewed.
  - The update happens the way it happens on the phone. The server switches to the new build. The new service worker waits, and the page goes to the background (simulated by the visibility event, as in T-2) and reloads into the new build (D-14). The test then checks that the calm update note shows and the place is kept. A second check keeps the previous build open in another tab and requires the new build's upgrade to finish anyway, because an open connection to the old version can block an IndexedDB upgrade.
  - Proof that nothing was lost: a backup is exported with T-19 in the new build. It must hold every seeded row, matched by primary key, with the same count per table. Rows that a new schema version reshapes must match the expectations of that version's unit migration test.
  - In CI the test runs in the T-16 build job before the built files are uploaded. A failure stops the build job, so the deploy job, which needs it, does not run. D-24 stays as it is: no new permission, no token for the fetch, and any new action pinned to a hash. Locally, `npm run e2e:upgrade` runs the same test. It can take another commit as the previous build, for example before a push.
  Why: the NFR-5.b tests run on `fake-indexeddb`, so they cannot catch how Chrome's real IndexedDB, the service worker update (D-14) or a second open tab behave. T-2's two-build check was a one-off script that was not kept. Until T-14 a backup file can be saved but not restored, so a bad update would lose the owner's data for good. Taking the live build, not the commit before the push, matters because the deploy queue (D-24) can skip a push: then the phone goes from A to C, and the test must too. The test is built after T-7 because, with T-7, the push of T-20 itself is the first update after real data exists, and its own CI run already tests the T-7 build against T-20. Today is not delayed, and the test can save data through the real Today page. Alternatives: before T-7 (the test exists before any data, but Today slips by a medium task); only before the first schema version 2 (least work now, but updates that change no schema go untested); running it by hand before schema changes (depends on remembering); the commit before the push as the previous build (wrong after a skipped queued run); downloading the live files instead of rebuilding (exact bytes, but needs the file list from the minified service worker, which breaks easily). Consequences: each push takes about 1 to 2 minutes longer in CI (an estimate; T-20 measured 24 s on the first run, 2026-12-16). A push cannot deploy while the live site or the GitHub fetch is down. T-16 gains `version.json`. A task that adds a schema version adds its sample rows to the shared fixture. T-6 depends on T-20, so the build stage picks T-20 first. State: accepted 2026-12-03.
- **D-26** Daily use feeds the plan through a weekly review (Owner decides: the owner asked for the note and the weekly change requests on 2026-12-03; the weekly calm rating and aligning the review with the goal checks were Recommended and chosen by the owner). How:
  - From T-18 on, the owner keeps a short note on the phone of anything that feels off: a word that pressures, a step that is slow or unclear, an idea that does not fit, anything that breaks. The note is private and stays on the phone.
  - Once a week the owner turns the note into change requests with `/brief change <request>`, one request per run. Brief hands each one to Blueprint's change stage, which sorts it, records it and plans its tasks in the usual way. A week with nothing in the note needs no run.
  - Not everything waits for the week: anything that loses or risks data, or stops the app from opening, goes to `/brief change` at once, where it takes the incident path.
  - From day 1 on (D-23), each weekly review also records a 1 to 5 rating of how calm the app felt that week (G-1). The review falls on days 8, 15, 22, 29 and so on, so the reviews after 1, 2, 4 and 6 weeks also read the goal measures and include the backup that day 8 already asks for. Before day 1 the review is weekly from the T-18 install.
  - Each review leaves one line under Recent in `docs/STATE.md`: the date, the calm rating once day 1 has passed, and the changes it raised, or "nothing felt off".
  - Change requests and that line describe the app's behaviour, not the owner's personal life, because the repository is public from T-16 (D-19) and D-18 took the owner's own words out of the planning documents.
  Why: G-1's calm rating is the measure that matters most, and only daily use can show it. A weekly sitting turns small frictions into tracked changes before they wear the habit away, without stopping each build for every thought. Alternatives: a change request for each item as it comes (more interruptions, more half-formed changes), or waiting for the 2-week check (frictions pile up unrecorded). State: accepted 2026-12-03.
- **D-27** How the Today page behaves where the requirements leave room (Recommended, T-7, 2026-12-03). How:
  - "Try it today" on the surprise puts it on today's list. A picked idea counts as tried when it is marked done, which writes the `tried` entry the history and the sky read (G-2). Skip writes a `skipped` entry and sets the card aside until tomorrow; nothing on screen counts it (FR-3.d).
  - The limit of three counts open picks only, so a done or let-go pick makes room again (FR-4.a).
  - Carrying keeps today's row as `carried` and adds an open copy for tomorrow with one more carry, shrunk or not as it was (FR-4.c). From the third carry the pick offers to shrink, park or let go (FR-4.d). Park saves the idea for later and takes it off today, with no new pick status.
  - Open picks of earlier days stay where they were and never show on a later day, so there is no pile. Their idea can come back in suggestions (FR-4).
  - A pick can be marked done only while it is open, so a second tap or an out-of-date screen counts nothing twice. Done has no undo in T-7, because a star is never removed (FR-7.b).
  - The surprise record and the day's refresh count are two settings keys, `surprisesShown` and `suggestionRefreshes`. No schema change.
  - The app looks at the clock on start, on each return to the front, and once a minute, so a page left open moves to the new day after midnight (FR-3.a). An open is noted on start and on each return to the front, and also by that check when the app is in front as the day changes (D-23).
  Why: each choice is the calmest reading of FR-3 and FR-4 that keeps the data simple and needs no schema change. Alternatives: counting done picks toward the three (finishing would block a fourth small thing), carrying open picks forward by themselves (a pile by another name), "try" writing `tried` at once (a star before anything was done). Consequences: own tasks join Today with T-8. A picked own idea that is later removed is not shown and keeps its open place; T-10 decides what removing it does to the pick. State: accepted 2026-12-03 (T-7).
- **D-28** How the interview behaves where FR-1 leaves room (T-6, 2026-12-16; the avoid list, the resume and the questions were asked and the Recommended answers chosen by the owner, the rest Recommended). How:
  - Five questions: what the owner already enjoys (areas), usual energy (low, medium, high), time usually free (about 5, 15, 30 or 60 minutes), areas to explore, and anything to leave out for now (areas). Each can be skipped on its own, and every answer is saved as soon as it is given (FR-1.b).
  - Enjoyed and explored areas both come up more often, through the engine's `exploreAreas`. An area that is also left out is left out (FR-1.d). Answers that are not one of the offered choices are ignored, so old or odd rows cannot break Today.
  - The interview has its own address, `#/interview`, which is not in the places bar. Until it is finished or skipped, opening the app at Today replaces the address with the interview, so an install in use before T-6 is offered it too (FR-1.a, D-21) and the back button does not return to it. A deep link to another place is left alone. One tap on "Skip, go to Today" ends the offer, and the way to Today is never blocked, even if the setting cannot be saved.
  - Closed halfway, the next open at Today carries on from the next question, until it is finished or skipped (FR-1.b). Settings has "Change your answers", which resumes a half-finished interview or opens a finished one at the start with the answers chosen (FR-1.c). Skipping from there keeps a finished interview finished.
  - How the offer ended is the settings key `interviewOffer` (`finished` or `skipped`). Answers stay in the `interviewAnswers` table. No schema change.
  Why: the calmest reading of FR-1 that needs no schema change and keeps every other place reachable. Alternatives: offering it once only and resuming from Settings (gentler, but a half-finished interview is easily forgotten), a dialog over Today (harder to make accessible on a phone), avoiding long or high-energy ideas too (more engine work, and the energy and time answers already lean away from them). State: accepted 2026-12-16 (T-6).
- **D-29** How own tasks and routines behave where FR-5 leaves room (Recommended, T-8, 2026-12-18). How:
  - Things due today are offered under "Your own things" on Today with "Add to today". Once picked they count toward the three, like ideas (FR-4: picked "from suggestions or their own").
  - They are added and changed on their own page, `#/tasks`, linked from Today and not in the places bar.
  - A one-off task left undone does not appear on later days. It stays on that page with its date and no mark, so it can be given a new day. A done one-off is no longer listed, and its row is kept for the history.
  - The first step is optional. Without one, a pick is not offered shrinking; T-9 asks for one when the owner is stuck. For an own thing, "Park it for later" and "Let it go" both take it off today and keep it.
  - Deleting takes a second tap and also lets go an open pick of it, so no unseen place counts toward the three.
  Why: the calmest reading of FR-4 and FR-5 with no schema change and no pile. Alternatives: due things placed on the list by themselves (more than three could be due, and they would push out what the owner chose), managing them inside Settings (further from where they are used). State: accepted 2026-12-18 (T-8), open to change at the weekly review.
- **D-30** How help when stuck behaves where FR-6 leaves room (Recommended, T-9, 2026-12-18). How:
  - "I'm stuck" is on every open item on Today: the surprise while it is still offered, open picks, own things due and suggestions. The Tasks page, where things are only managed, has none. The first step an own thing is asked for is saved on the thing itself.
  - The five minutes are one settings key, `fiveMinutes`, holding the start time, the day it started, what it is for and whether the owner carries on. It is one of the few stored timestamps (D-16), because the time must survive sleep and a closed app. There is one at a time: starting another replaces it. No schema change.
  - When the time is up the owner can stop or keep going. "Stop here" counts as tried: the open pick of that thing on the starting day is marked done, or a done pick is added, which takes none of the three places. "Not now" puts the timer away and records nothing, at any moment, because a star is never removed (FR-7.b) and a start can be a slip.
  - A timer left running into another day still shows on Today and counts for the day it started.
  - "Low energy today" is a checkbox above the suggestions. It lasts for that day only, and the surprise does not change (D-17).
  Why: the calmest reading of FR-6 with no schema change and no accidental stars. Alternatives: the start putting the thing on today's list at once (a fourth thing would be refused), counting a try the moment the time ends (records things the owner did not do). State: accepted 2026-12-18 (T-9), open to change at the weekly review.
- **D-31** How the Ideas place behaves where FR-2 leaves room (Recommended, T-10, 2026-12-18). How:
  - The list shows 20 ideas at a time, own ones first, with filters for area, energy, longest time, and what to show: all, saved for later, own, or hidden. Hidden ideas appear only under "Hidden".
  - An own idea needs only a name; until every part but the door is filled in it is a draft. A built-in idea must stay complete. Two ideas may share a name, and the app says so.
  - An edit of a built-in idea stores only the fields that differ from the bundled one, so an update still reaches the others. "Bring back the original" drops the edit.
  - Deleting an own idea takes a second tap and lets go an open pick of it (D-27). One that was tried keeps its row, marked `removed`, because a star is never taken away (FR-7.b). No schema change.
  - A picked own idea that becomes a draft stays on Today; it offers "I'm stuck" only if it still has a first step.
  Why: the calmest reading of FR-2 that keeps every star and needs no schema change. Alternatives: an "add to today" button on each idea (not asked for by FR-2; a candidate for the weekly review), refusing duplicate names (stricter than needed). State: accepted 2026-12-18 (T-10), open to change at the weekly review.
- **D-32** How the reflection and the history behave where FR-9 leaves room (Recommended, T-11, 2026-12-18). How:
  - "From the late afternoon on" is 16:00 by the device's clock. The question is at the foot of Today and there is one per day, going round a list of ten.
  - Saving an empty field keeps nothing and leaves words already kept as they were. Deleting takes a second tap.
  - Journey lists only days with something tried or written, 14 at a time, and then the names of the ideas saved for later. A deleted own thing shows as "Something of your own", because its row is gone.
  - "Your journey so far" is closed until asked for and covers G-2 only: the different ideas and areas of days 1 to 28, and what was tried in two or more weeks of days 1 to 42, with no target beside them. It shows nothing about opened days (D-23), so G-1 is read from a backup file.
  Why: the calmest reading of FR-9 and A-6 with no schema change. Alternatives: showing the days opened in the first week (a daily count, and against D-23), a reflection for past days (not asked for). State: accepted 2026-12-18 (T-11), open to change at the weekly review.
- **D-33** How the night sky behaves where FR-7 leaves room (Recommended, T-12, 2026-12-18). How:
  - A star is one idea tried on one day, so trying the same idea on another day adds a star. Own tasks and routines have no area and add none.
  - A star's place depends only on its area and its number within that area, so stars never move. Editing a tried idea's area moves its star to that constellation.
  - The sky is at the top of Journey and is night in both appearances. A few stars twinkle softly, and none when "reduce motion" is on.
- **D-34** How the greeting behaves where FR-8 leaves room (Recommended, T-13, 2026-12-18). How:
  - It is one line on Today, in place of the fixed introduction under the heading.
  - Morning is from 05:00, afternoon from 12:00 and evening from 18:00 until 05:00.
  - A gap is any whole day without an open. The welcome back stays for the rest of that day, and the first ever open gets the usual greeting.
  Why: the calmest reading of FR-8 with no schema change. State: accepted 2026-12-18 (T-13), open to change at the weekly review.
- **D-35** How backup import and the backup hint behave where FR-10 leaves room (Recommended, T-14, 2026-12-18). How:
  - Restore is in Settings under Backup: choosing a file checks it at once, then asks before anything changes ("Restore this backup" or "Keep things as they are").
  - A file is checked for its shape: the app name, the format and schema versions, a readable export date, exactly the tables of its schema version, and rows with valid, unique primary keys. Fields inside rows are not checked one by one; the screens already read their own rows defensively. A refusal names one of four plain reasons (cannot be read, not a backup, damaged, from a newer version) and says nothing was changed.
  - An older file is upgraded in a temporary database through the same `SCHEMA_VERSIONS` migrations, which is removed afterwards. The upgrade runs first, so a file that cannot be upgraded saves nothing and changes nothing.
  - If the device holds any row, it is saved first as `gentle-day-before-restore-<day>.json`, named apart from the owner's own backups. On a new device that already noted today's open, this is a tiny file. Then every table is cleared and filled in one write transaction.
  - After a restore, `lastBackupAt` is the later of the file's own value and its export date, because the file is a backup of what is now on the device. Today is noted as opened again (D-23).
  - The hint shows on Today when the last backup is 30 or more days old. With no backup yet, the 30 days count from the first open, so a new install is left in peace. It records when it was shown as soon as it appears, so it comes at most once in 7 days, counted in the device's own days. It has a link to Settings and "Close the note", and shows no count of days.
  Why: the safest reading of FR-10.b to FR-10.e with no schema change and no new dependency. State: accepted 2026-12-18 (T-14), open to change at the weekly review.
- **D-36** How Polish comes into the app (FR-11; Owner decides on scope, choice of language, who it is for, the review and the gender-neutral wording, asked 2026-12-18 through the Brief skill; the home-screen name and the rest Recommended). How:
  - Scope: every screen and all built-in ideas, in one change; English stays fully supported. Not a smaller version (screens only), which would mix English ideas into Polish pages.
  - Choosing: a new settings key `language` (`pl` or `en`; no migration, it is a settings key). Until it is set, the app follows the device's preferred language as FR-11.a says. Settings has the choice. Because settings live in IndexedDB, the first render waits for the language (or reads a copy kept beside D-14's marker), so no other language flashes.
  - Text: each language is a typed message catalog in the code, one object per language with the same keys, so the type check refuses a missing Polish line. Plurals use the browser's `Intl.PluralRules`, and dates `Intl.DateTimeFormat` with the chosen language. No i18n library. Why: two languages and about 25 screens need no runtime dependency, the type check gives completeness for free, and everything stays in the bundle (NFR-2). Alternatives: i18next or FormatJS (mature, but a runtime dependency and more bundle for two languages), Lingui (a build step and macros).
  - Ideas: the Polish text of each built-in idea (title, tiny first step, door) sits in its own module keyed by idea ID, beside the English library, and a test requires every ID to have it. Stored rows keep only IDs, so nothing in the database changes. The owner's edits stay an overlay of changed fields (FR-2.e): an edited field shows the owner's text in both languages, and an edit made in Polish is compared with the Polish text, so untouched fields are not stored.
  - Wording: Claude drafts the Polish in the calm tone of the English, gender-neutral (FR-11.e), with no line shared between the greeting lists (D-34). The Polish banned-word list covers inflected forms (for example "zaległe", "zaległości", "musisz", "powinieneś", "powinnaś").
  - Offered only when complete: Polish is built in three tasks (T-21 the mechanism with English only, T-22 the screens, T-23 the ideas). Until T-23 is done and the owner has reviewed the text, the app neither offers Polish in Settings nor follows a Polish device, so each push in between can deploy as usual.
  - Review: before Polish is turned on, a script writes one readable file with every Polish line and idea next to the English, and the owner reads it in one sitting.
  - The home-screen name stays "Gentle Day" in both languages (D-12), because the installed app's manifest cannot follow the in-app choice.
  Why: the owner wants to read the app in their own language. Consequences: FR-11 is new; A-1 changes for on-screen text; NFR-3 and NFR-6 hold in both languages; no schema change and no new dependency; every later screen task writes its text in both languages. State: accepted 2026-12-18.
- **D-37** Releases use semantic versions, starting at 1.0.0 (Recommended, chosen by the owner 2026-12-18). How: a major number when a backup or stored data from the version before can no longer be used as it is, a minor number for new behaviour, a patch number for fixes. The version is in `package.json`, the notes are in `CHANGELOG.md`, and each release commit gets a tag such as `v1.0.0`. Pushes to `main` still deploy between releases; a tag deploys nothing. Why 1.0.0: every planned task is done and the app has been in use on the phone since 2026-12-03. Alternative: 0.1.0, which says the app may still change in ways that break data, and NFR-5 rules that out. State: accepted 2026-12-18.
- **D-38** How the app behaves when a page cannot be drawn (Recommended, T-26, 2026-12-18). How: each page has its own error boundary inside the frame, so the menu and the other places stay usable, and a second one covers the frame itself. Both show the same calm screen: "Export a backup" through the same export as Settings, and "Reload". It reads nothing until asked. Nothing is sent or stored about the error (NFR-2). Why: a blank installed app offers no way to save the data. Alternatives: one boundary around the whole app (simpler, but one broken page would block all the others on every reload), checking every field on restore (catches one cause only). State: accepted 2026-12-18 (T-26), open to change at the weekly review.
- **D-39** The button that opens the first step reads "Start here" / "Zacznij tu" instead of "I'm stuck" / "Trudno mi zacząć" (Owner decides, asked 2026-12-18, T-27). How: only the words change; where the button sits and what it does stay as in D-30 and D-31, which still use the old name. What it opens shows the step without "Start here: " in front, so the words are not said twice. Why: it is clearer and, in Polish, shorter, and it invites without asking the owner to say they are struggling (NFR-6). Alternatives: "Help" / "Pomóż" (reads as instructions for the app, or as a request to help someone), "First step" / "Pierwszy krok" (a picked card already shows "First step: …" above the button), "Gentle start" / "Łagodny start". State: accepted 2026-12-18 (T-27), open to change at the weekly review.
- **A-1** Documents, code, commits and on-screen text are in English. Validate at this checkpoint. State: confirmed 2026-11-19. Changed 2026-12-18 (D-36): on-screen text is in Polish or English (FR-11); documents, code, commits and tests stay in English
- **A-2** Claude writes the starting library of at least 150 ideas during the build, and its quality is good enough. Validate in the library task: the owner reads 20 random ideas and keeps, edits or drops each. If more than 5 are dropped, the library gets another pass. State: confirmed 2026-11-20 (T-4): the owner reviewed 20 random ideas and reported 5 or fewer dropped. The owner can still edit or hide any idea in the app once T-10 ships
- **A-3** The owner's phone runs a current Chrome on Android and installs the app to the home screen. Validate in the install task on the device. Changed 2026-12-03: validated in T-18, right after the deploy (D-20). State: confirmed 2026-12-03 in T-18 (owner-reported: Chrome on Android, installed to the home screen from Chrome's menu, opens standalone)
- **A-4** Data in the installed app persists on Android when persistent storage is granted. Validate in the install task by checking that settings shows storage as persistent, and again after a week of use. Changed 2026-12-03: first check in T-18, the week-later check in T-17 (D-20). First check 2026-12-03 in T-18 (owner-reported): Settings shows persistent storage as granted ("The browser will not clear it to free up space."). State: confirmed 2026-12-18 in T-17 (owner-reported: Settings still shows the storage as kept safe, 15 days after the install)
- **A-5** TypeScript 7 works with the ESLint TypeScript rules, Vite 8 and vite-plugin-pwa 2. Validate in the scaffold task. If not, use the newest TypeScript the tooling supports and record it. State: corrected 2026-11-19. TypeScript 7 is not supported by typescript-eslint (8.73.0 latest and 8.73.1-alpha.7 canary both declare the peer range `typescript >=4.8.4 <6.1.0`; npm registry, checked 2026-11-19), so the project uses TypeScript 6.0.3, the newest release in that range. Vite 8.3.8, vite-plugin-pwa 2.0.0 (peer `vite ^8`), Vitest 5.1.1, ESLint 10.15.0 and React 19.3.1 install together with no peer conflicts. jsdom 30 and 31 need Node 24.15 or newer. The owner's machine was updated from Node 24.14.1 to 24.22.3 (the 24 LTS security release of 2026-11-10) on 2026-11-19, so jsdom is on 31.0.1. Move to TypeScript 7 when typescript-eslint supports it.
- **A-6** The goal measures can be read from the local history, through the backup file or a quiet "your journey" view, without showing counts in daily screens. Validate at the 1-week and 2-week checks. Changed 2026-12-03: both checks count from day 1 (D-23), and until T-11 the backup file from T-19 is the way to read them, since it holds the opened days. State: open
- **A-7** The problem statement is right: starting things is hard, and to-do apps feel like pressure. Validate at this checkpoint. State: confirmed 2026-11-19
- **A-8** "Kinds of ideas" the owner can avoid (FR-1.d) are the nine areas, because the library describes an idea only by area, energy and time. Validate in T-6 when the questions are written; if the owner wants to avoid something else, such as long or high-energy ideas, add it to `Preferences` then. State: confirmed 2026-12-16 (T-6): the owner chose areas only when the questions were written (D-28)
- **A-9** In the app installed on Android Chrome, the export saves the backup file where the owner can find it (the Downloads folder), and the owner can copy it off the phone, for example to a computer or a cloud drive of their choice, by hand. Validate in T-19: after the deploy the owner exports on the phone, finds the file and opens it. If the installed app cannot save a download, use the browser's share sheet for the file in T-19 instead. State: confirmed 2026-12-03 (T-19, owner-reported: the installed app saved the file to Downloads, it opened, and the owner copied it off the phone; no share sheet needed)
- **A-10** Rebuilding the live commit from its own lock file gives the same app that is live, apart from the build-time marker (D-14). The upgrade test in T-20 rests on this. Validate in T-20: compare the list of precached files and their revisions in the rebuilt service worker with the live one. Record any difference other than the files that carry the marker. If they differ in more, test against the live files themselves instead. State: confirmed 2026-12-16 (T-20): the live commit `cfdfca2`, rebuilt from its own lock file in a worktree, precaches the same 12 files as the live `sw.js`. 10 have the same revision. The other 2 are the main bundle, which differs from the live one only in the build time (byte-identical with the ISO time masked), and `index.html`, which differs only in that bundle's name
- **Q-1** GitHub Pages on a free GitHub plan may need a public repository (unverified). Is a public repository acceptable? It holds only code and the idea library, never personal data. Owner decides. Blocks T-16. Default if unanswered: public. State: answered 2026-11-19, see D-13
- **Q-2** Should the growth picture be a garden, a map or a constellation? Owner decides (taste). Blocks T-12. Default if unanswered: a garden. State: answered 2026-11-19, see D-11
- **Q-3** What should the app be called on the home screen? Owner decides. Blocks T-2 (the manifest name). Default if unanswered: "Gentle Day". State: answered 2026-11-19, see D-12
- **Q-4** After the first-week trial, is the in-app greeting enough, or should an outside reminder (a calendar event or a free scheduled push) be added? Owner decides. Blocks nothing in the first version. Default: decide after T-17. State: answered 2026-12-18 (Owner decides): the greeting is enough, no outside reminder. A reminder can still be asked for later with a change request
- **Q-5** With a private repository (D-18), how is the app served for $0 (D-7)? Options: (a) publish only the built files to a second, public repository with Pages, keeping the source private ($0, a deploy token as a repository secret); (b) make `gentle-day` public at T-16, its history is already clean ($0, simplest); (c) GitHub Pro, about $4 a month, which breaks the $0 budget; (d) another free static host from the private repository, which changes D-7 and adds an account. Owner decides. Blocks the deploy half of T-16. Default if unanswered: (a). State: answered 2026-12-03, option (b), see D-19

## Tasks

### T-1 — Scaffold the project and toolchain
- Status: done
- Why: enabler — the project needs a working build, checks and repository before any feature; settles A-5
- Do: `git init` with `.gitignore` and `.gitattributes` (`* text=auto eol=lf`); scaffold with the official Vite React TypeScript template; strict TypeScript; ESLint and Prettier; Vitest with Testing Library and one passing test; Playwright with one passing smoke test; cross-platform npm scripts `dev`, `build`, `preview`, `lint`, `format`, `typecheck`, `test`, `e2e`, `check` (all checks); README (what, run, test); a short project `CLAUDE.md` with the confirmed commands. Confirm the versions in the Approach section work together, or fall back and record it in A-5.
- Done when: [x] `npm run check` passes on a clean checkout; [x] `npm run dev` serves a page; [x] A-5 is confirmed or the fallback is recorded
- Verify: `npm run check`; open the dev server
- Size: M · Model: standard
- Evidence (2026-11-19):
  - clean checkout verified: copied the files `git ls-files --others --cached --exclude-standard` lists into an empty folder, ran `npm ci` (0 vulnerabilities) and `npm run check`: Prettier check, ESLint and `tsc -b` clean, Vitest 1 file and 1 test passed. Also `npm run e2e` in the project: 2 passed (desktop-chrome, android-phone)
  - dev server verified: `npm run dev -- --port 5173 --strictPort`, opened http://localhost:5173/ in the browser pane: title and heading "Gentle Day", no console errors
  - A-5 fallback recorded: typescript-eslint 8.73.0 (latest and canary) supports TypeScript `>=4.8.4 <6.1.0`, so TypeScript is pinned to `~6.0.3`. A throwaway file showed that strict `tsc` catches an implicit `any` and type-aware lint catches `any`, unsafe returns and floating promises. See A-5
  - test-first: the App heading test failed against an empty `<main />` ("Unable to find … heading … Gentle Day"), then passed
  - independent check: not required (Lite)

### T-2 — Installable offline shell with a calm theme
- Status: done
- Why: NFR-1, NFR-3, D-12
- Do: vite-plugin-pwa with manifest, icons and an offline cache of all app files; an app layout with four places (Today, Ideas, Journey, Settings); calm design tokens for light and dark appearance, font scaling, and reduced motion; a calm "updated" note on a new version.
- Done when: [x] NFR-1.a holds in the build (manifest and service worker valid); [x] NFR-1.b holds for the shell in an offline end-to-end test; [x] NFR-1.c shows the update note; [x] NFR-3.c holds for the shell's transitions
- Verify: `npm run e2e -- shell`, which includes Chrome's own installability check (`Page.getInstallabilityErrors` over the DevTools protocol) on the preview build. Changed 2026-11-19: Lighthouse 12 removed its PWA category (https://github.com/GoogleChrome/lighthouse/releases/tag/v12.0.0, checked 2026-11-19)
- Size: M · Model: standard
- Evidence (2026-11-19):
  - NFR-1.a verified in the build: `npm run e2e` test "NFR-1.a …" passes on desktop-chrome and android-phone. The manifest has name and short name "Gentle Day", `display: standalone`, PNG icons 192 and 512 plus a maskable 512, and every icon loads as `image/png`; the service worker activates; Chrome's `Page.getInstallabilityErrors` returns no errors. Installing on the phone itself stays with T-17
  - NFR-1.b verified for the shell: e2e "NFR-1.b …" loads once, waits for the service worker, goes offline and reloads. A never-cached file fails to load (so the network is really off), the heading shows, all four places open, and the deep link `#/journey` loads. Both projects; `npx playwright test shell --repeat-each=3`: 30 passed
  - NFR-1.c verified: unit tests for the build marker and for applying a waiting version only when hidden; component tests for the note (shown, closable, absent with no update); e2e "NFR-1.c …" (no note on the first open, a note after an older build marker, gone after closing). By hand with two real builds in Playwright Chromium (a one-off script): the new build waited while the page was visible (0 reloads), took over after the page went to the background (1 reload), showed the note and kept the place `#/ideas`. Headless Chromium stays visible, so going to the background was simulated by the visibility event; on the phone it is checked in T-17
  - NFR-3.c verified for the shell: e2e "NFR-3.c …" with reduced motion lists every animated or transitioning CSS property on the page after the note shows and a place changes, and finds only `opacity`; the control test without reduced motion finds `transform`, so the check can fail
  - Also checked: light and dark contrast computed for every token pair (text 6.1:1 or more, borders and focus 3.4:1 or more; recorded in `src/styles/tokens.css`); a phone and a computer layout looked at in the browser pane; keyboard focus ring and focus order fixed on the computer; the dev server runs with no console errors
  - test-first: the component tests failed on the missing places navigation and note, the unit tests on the missing modules; the e2e tests were written before the configuration and first failed on the note text and the service worker state, then passed
  - independent check: not required (Lite)

### T-3 — Local data layer with migrations
- Status: done
- Why: NFR-5, D-4
- Do: a Dexie database with a version 1 schema for settings, interview answers, today's picks, own tasks and routines, idea states (saved, hidden, tried, skipped), owner idea edits and own ideas, reflections and opened days; small typed repository functions; a persistent-storage request and status; a migration test harness that seeds an old version and upgrades it.
- Done when: [x] NFR-5.a holds (requested, status readable); [x] NFR-5.b has a passing harness test with a sample migration; [x] repository functions are covered by unit tests
- Verify: `npm test -- data`
- Size: M · Model: standard
- Evidence (2026-11-20):
  - NFR-5.a verified: unit tests in `src/data/storage.test.ts` (asks once when not persistent, skips the request when already persistent, best-effort on refusal or a failing request, unsupported without `navigator.storage`, status readable without asking). Component tests in `src/App.test.tsx` show the Settings note for all three outcomes and only in Settings. e2e `storage.spec.ts` on desktop Chrome and Pixel 7 loads the built app, counts real `navigator.storage.persist()` calls (more than 0) and sees the Settings note. Mutation check: with the startup call removed, the e2e test fails. Whether the phone grants persistence is A-4, checked in T-17
  - NFR-5.b verified: `src/test/migrationHarness.ts` seeds a database at an old version with plain Dexie, reopens it at the new version list and hands it to a check. `migrations.test.ts` has a sample version 2 (renames a field, adds an index) that upgrades three rows with none lost; with `applySchema` changed to skip upgrade functions that test fails (mutation check, restored). It also freezes version 1 as released, checks version numbers rise, and opens a version 1 database holding a row in every table in the current schema. These become the real upgrade tests once a version 2 ships
  - repository functions verified by unit tests (`settings`, `today`, `ideas`, `journey` test files: settings, interview answers, picks, tasks and routines, idea states, tried and skipped log, built-in idea edits, own ideas with drafts, reflections, opened days). `npm test -- data`: 6 files, 44 tests passed
  - real browser: a throwaway script (not kept) drove the dev server in Playwright Chromium with real IndexedDB. It wrote through the repositories, reloaded the page and read the same data back, then opened a version 1 database in the current schema with its row intact; no console errors
  - checks run: `npm run check` (Prettier, ESLint, `tsc -b`, Vitest: 9 files, 60 tests passed) and `npm run e2e` (14 passed on desktop-chrome and android-phone); `npm audit --omit=dev`: 0 vulnerabilities
  - test-first: the new test files failed on the missing modules (6 files) and the App tests on the missing Settings note, before any implementation
  - independent check: not required (Lite)

### T-4 — The idea library
- Status: done
- Why: FR-2, A-2
- Do: a typed library module with at least 150 small ideas across the nine areas, each with all the fields from FR-2.a, and warm, pressure-free wording; a test that validates every entry (fields, areas, unique IDs, no banned words from NFR-6.a); the owner reviews 20 random ideas.
- Done when: [x] FR-2.a holds, checked by the validation test; [x] the owner's review of 20 ideas is recorded under A-2
- Verify: `npm test -- library`; the owner's review
- Size: M · Model: standard
- Evidence (2026-11-20):
  - FR-2.a verified by `src/library/library.test.ts` (10 tests): 162 ideas, 18 in each of the nine areas, each with a title, an area, a time (a multiple of 5, 5 to 120 minutes), an energy level and a tiny first step; 142 of 162 have a door. IDs are `area-NNN`, unique and never reused. Titles are unique, and text lengths fit a phone card. Every area holds at least 3 ideas of each energy level, so FR-6.c has low-energy swaps in every area (6 low, 7 medium, 5 high per area)
  - NFR-6.a checked for the library by `src/content/bannedWords.ts` (a shared list of pressure words and health-claim words, whole words only; T-15 reuses it for all screens, with 4 tests of its own). Test-first: both test files failed on the missing modules. The check then caught a real "behind" in `learning-011`, which was reworded
  - `IdeaFields.area` is now the `AreaId` type (the nine), as D-16 planned
  - checks run: `npm test -- library bannedWords`, `npm run check` (Prettier, ESLint, `tsc -b`, Vitest: 11 files, 74 tests passed) and `npm run e2e` (14 passed)
  - owner's review of 20 random ideas (A-2), owner-reported 2026-11-20: 20 were drawn at random and shown in the session; the owner reported 5 or fewer dropped, so no extra pass is needed. The owner gave no per-idea notes
  - independent check: not required (Lite)

### T-5 — Suggestion engine
- Status: done
- Why: FR-3, FR-6, FR-1
- Depends on: T-4
- Do: pure functions seeded by the date that pick the daily surprise and a refreshable set of suggestions from the library, honouring the interview, avoid list, hidden ideas and drafts, a 30-day no-repeat rule, area variety, and low-energy swaps.
- Done when: [x] FR-3.a, [x] FR-3.b, [x] FR-3.c, [x] FR-1.d and [x] FR-6.c hold in unit tests named after them, including the clock-change and few-ideas edge cases
- Verify: `npm test -- engine`
- Size: M · Model: deep
- Evidence (2026-11-20):
  - FR-3.a verified: `src/engine/days.test.ts` checks one key for every moment of a local day, a new key across midnight, and the phone's time zone rather than UTC (one moment is 21 November in Pacific/Auckland and 20 November in America/Los_Angeles, using `vi.stubEnv('TZ')`). It also checks day arithmetic across months, years, a leap day and a daylight-saving change. `src/engine/surprise.test.ts` checks that asking again gives the same surprise. Once shown, the surprise stays all day, even when the interview leans elsewhere, an own idea is added, or the stored one is not what the engine would choose now. The next day brings a new one. Clock-change edge cases: set back to a day already shown and forward again, each day gives back its own surprise; set back to a day never shown, it repeats none of the last 10
  - FR-3.b verified: a third of the library hidden gives no hidden surprise over 365 days, and a surprise hidden during the day is replaced. A draft is never offered, and an own idea with an empty field is left out (`ideas.test.ts`). No surprise repeats within 30 days over 365 days. Few-ideas edge cases: with 10 eligible ideas over 40 days, each comes back only after the other 9 (smallest gap 10). With 1 idea it is offered every day. With none the engine offers nothing and does not fail. Suggestions never include a hidden idea or a draft over 40 refreshes
  - FR-3.c verified: every full 7-day window over 365 days of daily surprises holds at least 3 areas. This also holds when the app is opened only every second or third day (at least 3 areas, or as many as surprises shown) and when the interview leans on one area
  - FR-1.d verified: three avoided areas never appear in 365 days of surprises, or in suggestions over 60 days with 6 refreshes each, also on low-energy days. When every area is avoided, nothing is eligible
  - FR-6.c verified: over 30 days, the low-energy set is all low-energy, each idea from the same area as the one it replaces, with no duplicates. A suggestion that is already low stays. When its area has no low-energy idea left, a low one from another area takes its place. With no low-energy idea at all, the usual set stays
  - Also tested: sets of 3 from different areas, the same for the same day and refresh, with no overlap over 10 refreshes, still offered after every idea was shown, and still from 3 areas when today's surprise is left out. Picking one keeps the other two in place, and fewer than 3 eligible ideas give what there is. The interview's lean (FR-1, wired in T-6): an area to explore was the surprise on more than 60 of 365 days, and a low usual energy with 15 free minutes raises the share of fitting suggestions above 1.5 times their share of the library. Leaving one idea out keeps the seeded order of the others (`rank.test.ts`)
  - mutation checks, each restored afterwards: removing the 30-day rule, the area variety, the kept surprise, the avoid filter, the area spread, the exclusion of picks, or the same-area swap each makes at least one named test fail. The kept-surprise rule at first broke no test, so the test "keeps the surprise already shown today, even one the engine would not choose now" was added
  - real output: a throwaway script (not kept) printed a week of surprises and usual and low-energy suggestions from the real library. It showed one set with two Body ideas once the surprise was stepped over. A test reproduced it, failed, and passes after the fix (the gap is filled from a new area)
  - checks run: `npm test -- engine` (5 files, 50 tests passed) and `npm run check` (Prettier, ESLint, `tsc -b`, Vitest: 16 files, 124 tests passed). `npm run e2e` not run: no screen uses the engine yet (T-7). No new dependencies
  - test-first: all four engine test files failed on the missing modules before any implementation
  - independent check: not required (Lite)

### T-16 — Deploy to GitHub Pages
- Status: done
- Why: D-7, D-19, D-20, D-24, D-25
- Depends on: T-2
- Do: Done first (2026-12-03): the GitHub repository and the push of `main`. Then: check that the pushed history holds no personal data (commit author addresses, the owner's own words) and make `majkel1989/gentle-day` public (D-19). Add a GitHub Actions workflow that, on every push to `main`, runs `npm run check` and `npm run e2e` and publishes the build to GitHub Pages with the base path `/gentle-day/`, including the manifest's scope and start URL. The build writes `version.json` next to the app, holding the commit it was built from, so T-20 can find the live build (D-25). The app never reads that file. Lock the workflow down as D-24 says: `permissions: {}` at the top, `contents: read` for the build job, only `pages: write` and `id-token: write` for the deploy job; every action pinned to a full-length commit hash looked up from its own repository's tag, with the release as a comment; the workflow-level concurrency group `pages` with `cancel-in-progress: false`; checkout with `persist-credentials: false`; all repository and dependency code in the build job, and the deploy job running only actions/deploy-pages. Then set the repository's Actions to allow only actions created by GitHub and to require full-length commit hashes, and limit the `github-pages` environment to `main`, recording what the settings offered. Making the repository public, the Pages setting, the Actions and environment settings and every push are the owner's go-ahead.
- Done when: [x] the history check is recorded and the repository is public; [x] the workflow passes on a push to `main`; [x] the site opens over HTTPS at https://majkel1989.github.io/gentle-day/ and is installable; [x] https://majkel1989.github.io/gentle-day/version.json names the pushed commit, and no app code requests it (D-25); [x] D-24 holds in the workflow file: no job has a permission beyond its list, the top level grants none, every `uses:` line names a 40-character hash that matches its release tag in the action's own repository, the concurrency group is at workflow level without cancelling, and the deploy job has no checkout or `run:` step; [x] the repository's Actions and `github-pages` environment settings are recorded as set, or the setting that is not offered is recorded under D-24
- Verify: the workflow run; open the address on the computer
- Size: S · Model: standard
- Changed 2026-12-03: moved ahead of T-6 so it is built next (D-20), and unblocked by Q-5: the repository becomes public instead of the app being served from elsewhere (D-19). Previously blocked on Q-5.
- Changed 2026-12-03: the workflow is locked down before it is written (D-24): least-privilege permissions per job, pinned actions, a concurrency queue, no token on disk, a deploy job that runs no code, and repository settings that allow only GitHub's own pinned actions. Two "Done when" items added. Size stays S.
- Changed 2026-12-03: the build also writes `version.json` with its commit, so the upgrade test in T-20 can rebuild exactly what is live (D-25). One "Done when" item added. Size stays S.
- Evidence: 2026-12-03 first half done: private repository https://github.com/majkel1989/gentle-day created with the GitHub CLI and set as `origin`; `main` pushed and `git ls-remote origin` shows `refs/heads/main` at the local head.
  - history check: verified 2026-12-03 before the switch. `git log --format='%an <%ae> | %cn <%ce>' main` shows one identity, the GitHub noreply address, as author and committer of all 15 commits. A search of every file in every commit of `main` for email addresses found none, and a search for the owner's names and "gmail" found only the word "Gmail" in a STATE.md line about old local branches, which no longer exist. The planning documents added since the rewrite hold no personal content (read through the diff from the first pushed commit). Then `gh repo edit --visibility public` (owner's go-ahead); `gh api repos/majkel1989/gentle-day` shows `visibility=public`
  - workflow: verified. `.github/workflows/deploy.yml`, pushed with the T-16 commit, run https://github.com/majkel1989/gentle-day/actions/runs/47178173468 passed: build 1m4s (`npm run check`, then `npm run e2e` with 18 passed), deploy 11s
  - live site: verified with a throwaway Playwright script in headless Chrome (not kept): https://majkel1989.github.io/gentle-day/ loads with the title "Gentle Day", the service worker is activated with scope `/gentle-day/`, all four places open, `Page.getInstallabilityErrors` returns none and `Page.getAppManifest` reports no errors. The only host requested is `majkel1989.github.io`. `curl -sI` shows HTTP 200 over HTTPS, and plain HTTP answers with a 301 redirect (Pages `https_enforced: true`). The phone check is T-18
  - version.json: verified. The live file returns `{"commit":"9406d678c32d4906a92ea7c7efcb1174c15a546f"}`, the pushed T-16 commit. The app made 0 requests to it while all four places were opened and the page was reloaded. The new e2e test `D-25 version.json names the built commit, and the app never requests it` checks the same, plus that `sw.js` does not precache it, on both projects
  - D-24 in the file: verified by reading it. `permissions: {}` at the top; build `contents: read`; deploy `pages: write` and `id-token: write` only. The 4 `uses:` lines all match `@<40 hex> # v<release>`, and each hash is the tag's commit, read with `git ls-remote` from the action's own repository and confirmed as a commit with `gh api repos/actions/<name>/commits/<hash>`: checkout v7.0.1, setup-node v7.2.0, upload-pages-artifact v5.0.0 (it pins its nested upload-artifact v7.0.0 by hash too), deploy-pages v5.0.1. These were still the latest releases. The `pages` concurrency group is at workflow level with `cancel-in-progress: false`. The deploy job has no checkout and no `run:` step. actions/configure-pages is not used (see D-24)
  - repository settings: verified by reading them back with `gh api`. Actions: `allowed_actions=selected`, `sha_pinning_required=true`, `github_owned_allowed=true`, `verified_allowed=false`, no patterns; both settings are offered on this personal GitHub Free repository. Pages: `build_type=workflow`. The `github-pages` environment, created when Pages was turned on, already had a custom deployment branch policy with the one branch `main`, so nothing needed changing
  - test-first: the two new tests in `e2e/deploy.spec.ts` failed before the change (the manifest resolved to `/`, and `version.json` was the HTML fallback), then passed. The existing e2e tests now open relative paths under the `/gentle-day/` base URL
  - checks run: `npm run check` (format, lint, types, 16 files and 124 tests passed) and `npm run e2e` (18 passed) locally before the commit
  - independent check: not required (Lite)

### T-18 — Install on the phone early
- Status: done
- Why: NFR-1, NFR-5, A-3, A-4, D-20
- Depends on: T-16
- Do: Owner: open https://majkel1989.github.io/gentle-day/ in Chrome on the Android phone, install it to the home screen, and report. Record whether Chrome offered to install it and whether it opens standalone, whether the shell still opens with airplane mode on after the first load, and what Settings says about storage. Start the note on the phone for the weekly review (D-26).
- Done when: [x] NFR-1.a holds on the device; [x] NFR-1.b holds for the shell on the device; [x] A-3 is confirmed or corrected; [x] the storage status shown in Settings is recorded under A-4 (first check; the second is in T-17)
- Verify: the owner's report, recorded as evidence
- Size: S · Model: standard
- Added 2026-12-03 (D-20): the install and the first checks of A-3 and A-4, taken out of T-17 so they happen weeks earlier.
- Evidence (owner-reported, 2026-12-03, on the Android phone, in Chrome, with the build of commit `ca2554d`):
  - NFR-1.a: owner-reported. Chrome showed no install banner of its own on the first visit. The owner installed the app from Chrome's menu, and it opens standalone from the home screen, without the browser bar. Opening standalone means Chrome installed it as an app, so the offer is there, in the menu. Chrome shows its own banner only after its engagement checks, and the app does not ask for one (it handles no `beforeinstallprompt`), which keeps it free of prompts (NFR-6)
  - NFR-1.b for the shell: owner-reported. With airplane mode on after the first load, the installed app still opens. The whole app offline is checked in T-17
  - A-3: owner-reported, confirmed. The phone runs Chrome on Android, and the app is installed on the home screen
  - A-4 first check: owner-reported. Settings says "Your data is kept safe on this device. The browser will not clear it to free up space.", so persistent storage was granted. The week-later check stays in T-17
  - weekly review note (D-26): how to keep it was explained to the owner in this session. Starting it is the owner's own step, not a "Done when" item

### T-19 — Export a backup early
- Status: done
- Why: FR-10, NFR-5, NFR-2, A-9, D-22
- Depends on: T-3
- Do: an "Export a backup" button in Settings that saves the whole database as one readable JSON file named with the day, such as `gentle-day-backup-2026-12-10.json`. The file holds a backup format version, the database schema version, the export date and every row of every table in the current schema, read in one read transaction. Build it in the browser and save it as a download, with no network request. Record `lastBackupAt` after an export, and show a quiet "Last backup: <date>" line next to the button, or a plain line saying no backup has been made yet. No counts, no warning colours, nothing from the banned-word list (NFR-6). Import, validation and the weekly hint stay in T-14. Keep the file shape in one documented type, because T-14's import reads it.
- Done when: [x] FR-10.a holds in unit tests: with every table seeded, the exported file parses as JSON, carries the format version, the schema version and the export date, and holds every row of every table; [x] a test fails if a table of the current schema is missing from the file (checked by removing one); [x] a component test shows the "Last backup" line before and after an export, and its text passes the shared banned-word list; [x] an end-to-end test exports from Settings on desktop Chrome and Pixel 7, saves the download and finds the seeded data in it, with no network request during the export; [x] A-9: after the deploy the owner exports on the phone, finds the file and opens it, recorded as evidence
- Verify: `npm test -- backup`; `npm run e2e -- backup`; the owner's report from the phone
- Size: S · Model: standard
- Added 2026-12-03 (D-22): the export half of T-14, moved ahead of the Today page so real data on the phone always has a way to be saved.
- Evidence (2026-12-03):
  - FR-10.a verified: `src/data/backup.test.ts` seeds a row in all ten tables, exports through `exportBackup`, parses the saved text as JSON and finds `app`, `formatVersion` 1, `schemaVersion` equal to the last entry of `SCHEMA_VERSIONS`, the export date, and every row of every table equal to what the database holds. It also checks that the export reads in one `'r'` transaction, names the file `gentle-day-backup-2026-12-10.json` from the local day, records `lastBackupAt` after the save, and records nothing when the save throws. The file shape is the documented `BackupFile` type in `src/data/backup.ts`, which T-14's import reads. The export walks the open database's tables, so a table added by a later schema version is included without a code change
  - missing table verified: the test "every table of the current schema is in the file" compares the file's table names with the names declared in `SCHEMA_VERSIONS`, not with the export's own list. Mutation check, restored afterwards: leaving `openedDays` out of the export made 2 of 7 tests fail (that one and "holds every row of every table")
  - "Last backup" line verified: `src/shell/BackupSection.test.tsx` shows "No backup has been made yet." before any export, "Last backup: 1 December 2026" for an earlier date, and today's date after pressing "Export a backup". The section's text passes `findBannedWords` in each case. A save that throws shows "The backup could not be saved this time. Your data is unchanged.", keeps the earlier line and logs the error for developers. The date is written in English whatever the device language (A-1). No warning colours: the line uses the muted text colour of the storage note
  - end-to-end verified: `e2e/backup.spec.ts` opens Settings, writes rows into `openedDays` and `reflections` with plain IndexedDB, waits for the service worker to finish its first-load caching, presses "Export a backup", saves the download, and finds a file named `gentle-day-backup-YYYY-MM-DD.json` holding format version 1, schema version 1, a valid export date and exactly the seeded rows. The line then shows "Last backup: …". No http or https request was made anywhere in the browser context from the press to the end, on desktop Chrome and Pixel 7. Its first run caught the service worker's first-load precache, not the export, so the test now waits for it as `shell.spec.ts` does
  - by hand: the dev build in the browser pane at 375×812 showed the section under Storage, and pressing the button changed the line to "Last backup: 3 December 2026"
  - A-9 verified (owner-reported, 2026-12-03): after the deploy (run passed, the live `version.json` named the T-19 commit), the owner exported from Settings in the app installed on the Android phone, found the file in Downloads, opened it and copied it off the phone. All steps worked
  - checks run: `npm test -- backup` (2 files, 11 tests passed), `npm run check` (Prettier, ESLint, `tsc -b`, Vitest: 18 files, 135 tests passed), `npm run e2e -- backup` (2 passed) and `npm run e2e` (20 passed). No new dependencies
  - test-first: both test files failed on the missing modules before any implementation
  - independent check: not required (Lite)

### T-7 — Today page
- Status: done
- Why: FR-4, FR-3, G-1, A-6, D-23
- Depends on: T-3, T-5, T-19
- Do: today with the greeting area, the surprise card (try, save, skip), suggestions with refresh and the rest-day note, up to three picks, done, carry over, shrink and let go, and the gentle offer after three carry-overs. Store the record of surprises shown and read today's day key again when the app comes back to the front, so a new day brings a new surprise while it is open (D-17, FR-3.a). Until T-6 the engine gets `NO_PREFERENCES` (`src/engine/ideas.ts`), read in one place that T-6 fills in (D-21). Record the opened day quietly with `recordOpenedDay` at the app level: when the app starts while visible and whenever it comes back to the front, in the same place that reads the day key again. Log a failed write for developers, show the owner nothing, and never display opened days anywhere (D-23).
- Done when: [x] FR-3.d, FR-4.a, FR-4.b, FR-4.c and FR-4.d hold in tests; [x] FR-4.e: the owner times opening to choosing on the device in under 2 minutes (recorded in T-17); [x] G-1 recording (D-23): tests show that starting the app records today's day, a second start on the same day adds nothing, coming back to the front on a new day records the new day, starting on a place other than Today also records it, and a failed write leaves the screen working with nothing shown; [x] an end-to-end test opens the app, exports a backup (T-19) and finds today's day among the opened days, on desktop Chrome and Pixel 7; [x] after the deploy, the first backup from the phone shows day 1 (recorded as evidence)
- Verify: `npm test -- today`; `npm run e2e -- today`
- Size: M · Model: standard
- Changed 2026-12-03: built before T-6, right after T-18, and no longer depends on it (D-21). Previously depended on T-5 and T-6.
- Changed 2026-12-03: also depends on T-19 and is built right after it, so the export is live on the phone before the first real data (D-22).
- Changed 2026-12-03: also records the opened days, moved here from T-13, so the first week with Today is recorded and becomes day 1 to 7 of G-1 (D-23).
- Evidence (2026-12-03):
  - FR-3.d verified: `src/today/TodayPage.test.tsx` tries, saves and skips the surprise, each in one tap. Try puts it on today's list. Save marks the idea saved. Skip writes a `skipped` entry and leaves the card with "Set aside for today. Another surprise comes tomorrow.", with no digit, no banned word and no alert; it stays set aside when Today opens again. Also: the same surprise when Today opens again the same day, stored in `surprisesShown` (D-17), and a new one on the next day
  - FR-4.a verified: three suggestions are added, a fourth is refused with "Three at a time is plenty. Once one is done or let go, there is room for another." and nothing is written, and after one is let go the fourth goes on. Each pick shows its first step, and picked ideas are not suggested again that day. In `src/data/today.test.ts`, `addPickIfRoom` refuses a fourth open pick, and done or let-go picks make room again (D-27)
  - FR-4.b verified: "Show other ideas" gives a different set each time. The note "A rest day is fine too. Nothing here has to happen today." shows only after the fifth, with no digit or banned word. Set and note are the same when Today opens again, and the next day starts without the note
  - FR-4.c verified: Done is one tap, writes a `tried` entry and leaves a quiet "Done". Carry to tomorrow, Shrink to the first step and Let it go are two taps each, through "Other options". A carried pick shows on the next day. A shrunk pick shows its tiny step, with "A small start on: …". Let go writes nothing to the log. Open picks of an earlier day do not show on today. Done and carry change only an open pick, so a second tap counts nothing twice (test written first, failed, then passed)
  - FR-4.d verified: from the third carry a pick shows "This one keeps coming along. Something lighter is fine too." with Shrink, Park it for later and Let it go, with no digit, no banned word and no alert. There is no offer at two carries, and Park saves the idea and takes it off today. No warning colour: the Today styles in `src/styles/app.css` use only the existing calm tokens, which have no red (NFR-6.b). The whole page with a done and a carried pick passes the banned-word list
  - G-1 recording (D-23) verified: `src/today/openedDays.test.tsx` renders the whole app. Starting while visible records today, and a second start the same day adds nothing. Going to the background, moving the clock to the next day and coming back records the new day and shows its date. Starting in the background records nothing until the app is in front. Starting on Journey also records. A failing write is logged for developers, while the screen works and shows nothing about it. Opened days never appear on any of the four places. The recording lives in `useDayKey` at the app level, which also reads the day again
  - end-to-end verified: `e2e/today.spec.ts` on desktop Chrome and Pixel 7 opens the built app on Today, sees the same surprise after a reload, adds a suggestion and marks it done, then exports a backup from Settings. The file holds today's day (from the browser's own clock) as the only opened day, the done pick, a `tried` entry and `surprisesShown`
  - by hand: the dev build in the browser pane at 375×812 in dark appearance and 1024 wide in light appearance. Picking a suggestion, opening "Other options", a pick with three carries showing its offer, skipping the surprise and five refreshes with the rest-day note all looked calm and worked. The console showed no errors. The "Other options" triangle was missing (a flex summary) and is fixed
  - FR-4.e: verified on the phone, under 2 minutes (owner-reported 2026-12-18, recorded in T-17). Before that: unverified, the owner times it on the phone
  - deploy verified: `main` fast-forwarded to the T-7 commit and pushed with the owner's go-ahead. The workflow run passed (build 1m48s with the 22 e2e tests, deploy 9s), and the live `version.json` named the T-7 commit
  - day 1 on the phone verified (owner-reported, 2026-12-03): in the installed app the Today page looked as expected, and a backup exported from Settings held that day's date under `openedDays`. Day 1 of the goal measures is 2026-12-03 (D-23), so days 1 to 7 run to 2026-12-09
  - tests changed: the update-note tests in `src/App.test.tsx` and `e2e/shell.spec.ts` now find the note by its words, since Today has status lines of its own. `e2e/backup.spec.ts` now expects the seeded opened day among others, since the app records today itself. No test was weakened
  - checks run: `npm test -- today` (3 files, 46 tests passed), `npm run e2e -- today` (2 passed), `npm run check` (Prettier, ESLint, `tsc -b`, Vitest: 20 files, 173 tests passed) and `npm run e2e` (22 passed). No new dependencies and no schema change
  - test-first: the new data tests failed on the missing functions, the Today page tests on the missing module, and the opened-day tests on nothing being recorded, before any implementation
  - independent check: not required (Lite)

### T-20 — Upgrade test from the live build in a real browser
- Status: done
- Why: NFR-5, D-16, D-24, D-25, A-10
- Depends on: T-7, T-16, T-19
- Do: an end-to-end upgrade test as D-25 describes.
  - Find and build the previous build. Read `version.json` from the live site, fetch that commit without a token and build it in a temporary git worktree with its own lock file. Remove the worktree afterwards. If the file, the fetch or the build fails, the test fails with a plain message.
  - Serve both builds on one origin. A small Node server with no new dependency serves `/gentle-day/` on one port, first the previous build and then the new one.
  - Save data with the previous build, on desktop Chrome and Pixel 7. Every table of the previous schema gets rows from a shared fixture of sample rows for each released schema version, through the Today page where it writes them and directly into IndexedDB for the rest. Move the "a row in every table" sample out of `src/data/migrations.test.ts` into that fixture, so both tests use it.
  - Switch to the new build and let the update take over through D-14's path: page hidden, reload.
  - Check: the update note shows, the place is kept, and a T-19 export holds every seeded row by primary key, with the same count per table. A second check runs with the previous build still open in another tab.
  - Add the cross-platform script `npm run e2e:upgrade`, which takes an optional other commit, and put the command in `CLAUDE.md`. Add the test to the T-16 workflow's build job before the upload, under D-24.
  - Check A-10, and record how much longer a CI run takes.
- Done when:
  - [x] NFR-5.c holds on desktop Chrome and Pixel 7: after an update from the previous build on the same origin, the export holds every seeded row of every table, the update note shows and the place is kept.
  - [x] With the previous build still open in a second tab, the new build's upgrade finishes and its data checks pass.
  - [x] The test can fail. Mutation checks on a throwaway new build each make it fail, and are then removed: an added schema version whose upgrade empties one table; a database opened under another name; an export missing one table.
  - [x] When `version.json` cannot be read or its commit cannot be fetched, the test fails with a plain message (shown by pointing it at a wrong address).
  - [x] In the workflow, the test runs in the build job before the upload, and the deploy job needs the build job. D-24 still holds, as checked under Checks.
  - [x] The first CI run on the push of this task passes, testing the live T-7 build against this one, and its time is recorded.
  - [x] `npm run e2e:upgrade` runs in Windows PowerShell.
  - [x] A-10 is confirmed or corrected.
  - [x] Regression: `npm run check`, `npm run e2e` and the Today tests pass, and the migration tests pass with the shared fixture.
- Verify: `npm run e2e:upgrade`; the workflow run on the push; reading the workflow file
- Size: M · Model: standard
- Added 2026-12-03 (D-25): the NFR-5.b tests use a simulated database and T-2's two-build check was a one-off. Until T-14 a backup can be saved but not restored, so every update from the live build is now tested in a real browser before it deploys.
- Evidence (2026-12-16):
  - NFR-5.c verified: `npm run e2e:upgrade` read the live `version.json` (commit `cfdfca2`, the T-7 build), rebuilt it in a temporary worktree, built the working tree, and passed 4 of 4 tests (1m47s locally, from Git Bash). In each test, on desktop Chrome and Pixel 7, a pick taken to done on the Today page and the version 1 sample rows of `src/test/sampleRows.ts` fill all ten tables. Journey is the place being viewed. The server then switches to the new build, the new service worker waits, the page goes to the background and reloads. The update note shows, Journey is still the place, and the new build's T-19 export holds every row of every table by primary key, with the same count per table and the same values
  - second tab verified: the second test keeps a first, uncontrolled load of the previous build open with its database connection, updates in another tab and passes the same data checks. The old tab is never reloaded. With a throwaway correct schema version 2 (same rows), both tests passed too, so the upgrade also finishes through a real IndexedDB version change with the old tab open. Every tab the service worker controls reloads when the new version takes over, so only an uncontrolled first load can stay on the old build
  - can fail verified: mutation checks on throwaway new builds, each restored before the next, desktop Chrome, both tests: a schema version 2 whose upgrade empties `tasks` failed both ("rows in tasks", expected 1, received 0); the database opened under another name failed both ("rows in ideaEdits", received 0); an export without `ideaEdits` failed both ("table ideaEdits in the export", received undefined)
  - plain failure verified: `--live https://majkel1989.github.io/no-such-app/` stopped with "The upgrade test could not read the live build's version from …/version.json (Error: HTTP 404). Nothing should deploy until it can." and `--from` an unknown full hash stopped with "The upgrade test could not fetch commit … from https://github.com/majkel1989/gentle-day.git." and git's "not our ref". Both exited with 1 and left no worktree or temporary folder behind
  - workflow verified by reading `.github/workflows/deploy.yml`: `npm run e2e:upgrade` runs in the build job after `npm run e2e` and before actions/upload-pages-artifact, and the deploy job still `needs: build`. D-24 holds: no new action, no permission change, `permissions: {}` at the top, the four actions still pinned to hashes, the `pages` queue unchanged, the deploy job still runs only actions/deploy-pages. The fetch uses the public repository URL with no token, and keeps a shallow clone shallow
  - A-10 verified: see A-10
  - regression verified: `npm run check` (Prettier, ESLint, `tsc -b`, Vitest: 20 files, 174 tests passed, the migration tests with the shared fixture among them) and `npm run e2e` (22 passed, the Today test among them). `playwright.config.ts` ignores `e2e/upgrade/`, so `npm run e2e` does not run the upgrade test
  - Windows PowerShell verified: the first run in a PowerShell terminal built both versions and then stopped because Playwright's Chromium was not installed for the owner's Windows profile. After `npx playwright install chromium` there (owner's go-ahead, 2026-12-16), `npm run e2e:upgrade` in the same PowerShell passed 4 of 4 in 1.6m
  - first CI run verified (2026-12-16): after the owner's go-ahead, `main` was fast-forwarded to T-20 and pushed. The workflow run passed. The upgrade step read the live `version.json`, fetched the T-7 commit `cfdfca2` into the shallow checkout without a token, built it and ran 4 of 4 tests ("4 passed (23.5s)"). The step took 24 s, the build job 1m41s and the deploy job 9 s. That is well under D-25's estimate of 1 to 2 minutes extra. The live `version.json` then named the T-20 commit
  - test-first: `e2e/upgrade/upgrade.spec.ts` was written before its helpers. It passed on its first run, so the mutation checks above show that it can fail
  - new files: `e2e/upgrade/` (`upgrade.spec.ts`, `prepareBuilds.ts` global setup, `twoBuildServer.ts` with `node:http`, `builds.ts`, `run.ts`), `playwright.upgrade.config.ts`, `src/test/sampleRows.ts`. No new dependencies
  - independent check: not required (Lite)

### T-6 — Optional interview
- Status: done
- Why: FR-1
- Depends on: T-3, T-5, T-7, T-20
- Do: a short, skippable interview of about five questions, saved after each answer, resumable, and editable from settings; feeds the engine by turning the answers into its `Preferences` (D-17), in place of the `NO_PREFERENCES` that T-7 uses, and settles A-8. The interview is offered once, on the first open where it has not been offered yet (a settings key, no schema change), so the phone install that was in use before T-6 shipped is offered it too; skipping lands on the Today page (FR-1.a, D-21).
- Done when: [x] FR-1.a (including the offer on an install opened before T-6), [x] FR-1.b and [x] FR-1.c hold in component or end-to-end tests, with FR-1.c checked on the Today page (new answers change the next suggestions); [x] the Today tests from T-7 still pass
- Verify: `npm test -- interview`; `npm run e2e -- interview`; `npm run e2e -- today`
- Size: M · Model: standard
- Changed 2026-12-03: built after T-7 and now depends on it; offers the interview once to an install already in use (D-21). Previously depended on T-3 and T-5 and came before T-7.
- Changed 2026-12-03: also depends on T-20, so the upgrade test is in place before it (D-25). It adds no schema version.
- Evidence (2026-12-16):
  - FR-1.a verified: component tests in `src/App.test.tsx`: a first open at Today shows "A few questions", which is not in the places bar, and "Skip, go to Today" lands on Today and stores `skipped`. An install with an opened day from before T-6 is offered it too. Once skipped, the app opens on Today, and a deep link to Journey is not redirected. E2e `e2e/interview.spec.ts` on desktop Chrome and Pixel 7: the first open of the built app shows the interview, one tap lands on Today with three suggestions, and the next open goes straight to Today
  - FR-1.b verified: `src/interview/InterviewPage.test.tsx`: each answer, a skipped one included, is in the database as soon as it is given, and after unmounting the page opens again at "Question 3 of 5". E2e on both projects: after one answer the page is closed, a new page at the app's start opens at "Question 2 of 5", and Back shows the first answer still chosen. Unit tests in `src/interview/questions.test.ts` for where it resumes
  - FR-1.c verified: `src/today/TodayPage.test.tsx` "FR-1.c new interview answers change the next suggestions": after the areas of today's surprise and suggestions are left out, Today shows a new surprise and three suggestions, none from those areas. E2e on both projects goes Today → Settings → "Change your answers" → leave out the areas shown → Finish, and the next Today shows four ideas from none of them. A finished interview opens at the start with its answers chosen (component test)
  - FR-1 edge cases verified: every question skipped finishes calmly and leans nothing; all areas chosen to explore are kept; an area both explored and left out is left out; unknown values (such as the old test row `energy: calm`) are ignored (`questions.test.ts`, `InterviewPage.test.tsx`). NFR-6: every question passes the banned-word list
  - Today tests from T-7 verified: `npm run e2e -- today` passes after its first open taps "Skip, go to Today" first, the way the owner would. `src/today/openedDays.test.tsx` starts with the offer skipped, because it is about opened days
  - A-8 verified: the owner chose areas only (D-28)
  - checks run: `npm test -- interview` (2 files, 18 tests passed), `npm run check` twice (Prettier, ESLint, `tsc -b`, Vitest: 22 files, 198 tests passed), `npm run e2e` (28 passed) and `npm run e2e:upgrade` from the live T-20 build (4 passed, 1.9m). No new dependencies and no schema change
  - looked at by hand: the dev build at phone size (375×812, dark theme) in the browser pane: the first open lands on question 1, the choices are full-width rows, and question 2 shows radios with Next, Skip this one and Back
  - test-first: the question tests failed on the missing exports, the page tests on the missing module, and the App and Today tests on the missing interview, before any implementation
  - independent check: not required (Lite)

### T-8 — Own tasks and routines
- Status: done
- Why: FR-5
- Depends on: T-7
- Do: add, edit, pause and delete one-off tasks and weekday routines; show them on the matching today page without piling up missed days.
- Done when: [x] FR-5.a, [x] FR-5.b and [x] FR-5.c hold in tests
- Verify: `npm test -- tasks`
- Size: S · Model: standard
- Evidence (2026-12-18):
  - FR-5.a verified by `src/tasks/` tests: a one-off task added for today or a later day is offered on Today on that day only; a past day is refused with a kind note
  - FR-5.b verified: a routine is offered once on each of its weekdays, a pick left open a week earlier does not show, and a routine with no weekdays is refused
  - FR-5.c verified: edit, pause and resume, and delete (second tap) work; delete also takes the thing off a day where it is open
  - checks run: `npm test -- tasks` (3 files, 23 tests passed), `npm run check` (Prettier, ESLint, `tsc -b`, Vitest: 25 files, 221 tests passed) and `npm run e2e` (30 passed). `npm run e2e:upgrade` not run here (no schema change; CI runs it before a deploy). No new dependencies
  - looked at by hand: the dev build at phone size (375×812, dark theme): a thing added on the new page is offered on Today under "Your own things"
  - test-first: the new tests failed on the missing modules and section before any implementation, and the once-done routine case failed before its fix
  - independent check: not required (Lite)

### T-9 — Help when stuck
- Status: done
- Why: FR-6
- Depends on: T-7
- Do: "I'm stuck" with the tiny first step or a prompt to write one; a five-minute timer that survives the phone sleeping (based on the start time, not a running counter); the low-energy switch.
- Done when: [x] FR-6.a, [x] FR-6.b and [x] FR-6.c hold in tests, including the timer after the app was closed
- Verify: `npm test -- stuck`
- Size: S · Model: standard
- Evidence (2026-12-18):
  - FR-6.a verified by `src/stuck/stuck.test.tsx`: "I'm stuck" shows the tiny first step of the surprise, a pick and a suggestion. An own thing without one is asked for "the smallest thing you could do in two minutes", empty words are refused kindly, and the step is saved on the thing
  - FR-6.b verified: the timer starts at 5:00 and stores its start time. Closed and opened 2 minutes later it shows 3:00, and the next day it is finished. When the time ends on screen it offers to stop or keep going. Stopping writes a `tried` entry and marks the pick done with a kind note, without a second pick, also when three things are already open. "Not now" records nothing
  - FR-6.c verified: the "Low energy today" checkbox swaps the suggestions for low-energy ones, lasts for that day only and brings the usual ones back when switched off. The same-area swap is covered by the engine's tests (T-5)
  - checks run: `npm test -- stuck` failed 14 of 14 before the implementation, then `npm run check` (Prettier, ESLint, `tsc -b`, Vitest: 26 files, 235 tests passed) and `npm run e2e` (30 passed). `npm run e2e:upgrade` not run here (no schema change; CI runs it before a deploy). No new dependencies
  - looked at by hand: the dev build at phone size (375×812, dark theme): the timer card counting down, a suggestion's first step and the low-energy checkbox, with no console errors
  - unverified on the phone: the timer across a sleeping screen is tested by moving the clock, not on the device
  - independent check: not required (Lite)

### T-10 — Browse and edit the library
- Status: done
- Why: FR-2
- Depends on: T-4, T-3
- Do: the Ideas place with filters by area, energy and time, save and hide, add own ideas with drafts, and edit any idea, with edits stored apart from the bundled library so updates keep them. Removing an own idea that is picked today must not leave an open place on Today that cannot be seen (D-27).
- Done when: [x] FR-2.b, [x] FR-2.c, [x] FR-2.d and [x] FR-2.e hold in tests, including a library update that keeps an owner edit
- Verify: `npm test -- ideas`; `npm run e2e -- ideas`
- Size: M · Model: standard
- Evidence (2026-12-18):
  - FR-2.b verified by `src/ideas/IdeasPage.test.tsx`: filters by area, energy and time together, "Saved for later" with save and take back, a kind empty note, and 20 more on request
  - FR-2.c verified: a hidden idea leaves the list, is found under "Hidden", can be shown again, and is no longer suggested on Today
  - FR-2.d verified: a complete own idea is added and listed first; a name alone is kept as a draft that is not suggested, and can be finished; deleting takes a second tap, leaves no unseen place on Today (D-27) and keeps the row of a tried idea
  - FR-2.e verified: only changed fields are stored, an edit survives a library that renames the same idea while other new values come through, and the original can be brought back
  - checks run: `npm run check` (Prettier, ESLint, `tsc -b`, Vitest: 27 files, 257 tests passed) and `npm run e2e` (32 passed, including `e2e/ideas.spec.ts` on desktop Chrome and Pixel 7). `npm run e2e:upgrade` not run here (no schema change; CI runs it before a deploy). No new dependencies
  - looked at by hand: the built app at phone size (375×812), the list in the dark theme and the edit form in the light theme. The pane logged that the service worker could not register; that code is unchanged and its end-to-end tests pass
  - unverified on the phone
  - independent check: not required (Lite)

### T-11 — Reflection and calm history
- Status: done
- Why: FR-9, A-6
- Depends on: T-7
- Do: the optional evening reflection with varied questions; the Journey place with a newest-first history of tried things and reflections; edit and delete a reflection; a quiet "your journey" summary that covers the goal measures without daily counts.
- Done when: [x] FR-9.a, [x] FR-9.b and [x] FR-9.c hold in tests
- Verify: `npm test -- journey`
- Size: M · Model: standard
- Evidence (2026-12-18):
  - FR-9.a verified by `src/journey/journey.test.tsx`: nothing before 16:00, one question from 16:00 that differs from the day before, the words kept, an empty field keeps nothing
  - FR-9.b verified: days newest first with what was tried and the words, no day without activity, skipped and unfinished things not shown, deleted own ideas and things kept
  - FR-9.c verified: edit and delete on Today and in the history
  - checks run: `npm run check` (Prettier, ESLint, `tsc -b`, Vitest: 28 files, 269 tests passed) and `npm run e2e` (34 passed, including `e2e/journey.spec.ts` on desktop Chrome and Pixel 7). `npm run e2e:upgrade` not run (no schema change; CI runs it before a deploy). No new dependencies
  - looked at by hand: screenshots of the built app at Pixel 7 size, Today in the light theme and Journey in the dark theme
  - unverified on the phone
  - independent check: not required (Lite)

### T-12 — Growth picture
- Status: done
- Why: FR-7, D-11
- Depends on: T-11
- Do: an SVG night sky drawn deterministically from tried ideas, one star style and constellation per area, placed so it grows calmly; a text description; reduced motion (only a gentle twinkle when motion is allowed).
- Done when: [x] FR-7.a, [x] FR-7.b, [x] FR-7.c and [x] FR-7.d hold in tests (same input gives the same picture; no removal path exists)
- Verify: `npm test -- sky`; look at it with 0, 10 and 300 tried items
- Size: M · Model: standard
- Evidence (2026-12-18):
  - FR-7.a verified: `src/sky/sky.test.tsx` (one star per try, nine shapes and colours, areas apart)
  - FR-7.b verified: the same file (300 added stars move none; a skip, a long gap and deleting a tried own idea change nothing; a source scan finds no code that changes the idea log)
  - FR-7.c verified: the same rows written in another order draw the same markup. A real restore on a second device waits for T-14
  - FR-7.d verified: description tests for 0, 1 and 12 stars; e2e `journey.spec.ts` sees the twinkle only without "reduce motion"
  - `npm run check` (282 tests) and `npm run e2e` (36) pass; `npm test -- sky` is part of the first
  - looked at by hand: screenshots of the built app at Pixel 7 size with 0, 10 and 300 tries
  - unverified on the phone
  - independent check: not required (Lite)

### T-13 — Gentle greeting
- Status: done
- Why: FR-8, D-6
- Depends on: T-7
- Do: varied greetings by time of day that do not repeat on consecutive days, and a plain welcome back after any gap. The opened days that T-7 records may be read for this.
- Done when: [x] FR-8.a, [x] FR-8.b and [x] FR-8.c hold in tests (no Notification API use in the code)
- Verify: `npm test -- greeting`
- Size: S · Model: standard
- Changed 2026-12-03: no longer records the opened day; T-7 does that from its first deploy (D-23). Previously: "record the opened day quietly for A-6".
- Evidence (2026-12-18):
  - FR-8.a verified by `src/greeting/greeting.test.tsx`: morning, afternoon and evening by the device clock, never the same on two days in a row over 400 days, and it moves on while the app is left open
  - FR-8.b verified: a plain welcome after gaps of one day to years, kept for the rest of that day, not after yesterday or on the first ever open, with no number and no banned word
  - FR-8.c verified: a source scan finds no Notification or push API
  - mutation checks, each restored: never seeing a gap, or never moving through the lines, each makes 2 of the 11 tests fail. The tests were written before the code but were not run to fail first
  - `npm run check` (293 tests) and `npm run e2e` (36) pass. `npm run e2e:upgrade` not run (no schema change; CI runs it before a deploy). No new dependencies
  - looked at by hand: screenshots of the built app at Pixel 7 size, light and dark
  - unverified on the phone
  - independent check: not required (Lite)

### T-14 — Backup export and import
- Status: done
- Why: FR-10, NFR-5
- Depends on: T-3, T-11, T-19
- Do: import of the file T-19 exports, with validation, upgrade of older versions through the schema migrations (D-16), an automatic safety backup with T-19's export before replacing existing data, and all-or-nothing writing; the weekly backup hint, based on `lastBackupAt`, which T-19 already records.
- Done when: FR-10.b, FR-10.c, FR-10.d and FR-10.e hold in tests, including a round trip on an empty database through T-19's export, and the import of a file saved in T-19's first format once a later schema version exists (or a frozen sample of that file); FR-10.a from T-19 still holds
- Verify: `npm test -- backup`; `npm run e2e -- backup`
- Size: M · Model: deep
- Changed 2026-12-03: the export (FR-10.a) moved to T-19 (D-22); this task keeps import, upgrades, the safety backup and the weekly hint, and now also depends on T-19. Previously it also built the export.
- Evidence (2026-12-18):
  - FR-10.b verified: `src/data/backupImport.test.ts` seeds every table, exports through T-19's `exportBackup`, empties the database and restores the file; every table then equals what it held, with `lastBackupAt` set to the export date (D-35). With nothing on the device no safety file is made; with data, the safety file is saved before anything is replaced and holds the old rows. Restored rows are found through their indexes, and new rows get new numbers. `e2e/backup.spec.ts` exports on one browser profile and restores in a fresh one on desktop Chrome and Pixel 7. It sees the safety download, "Everything from the backup is back.", and the reflection in Journey, with no network request
  - FR-10.c verified: 24 refused files (not JSON, cut off, other JSON, another app, newer format or schema, damaged versions, dates, tables, rows, keys, duplicates) each return their named reason. A failing safety save, a failing upgrade and a failing write in the last table each leave every table as it was. Component tests show the four plain messages with no Restore button and no banned word; an e2e test refuses a JSON file that is not a backup
  - FR-10.d verified: the frozen first-format file `src/test/backupFormat1Sample.ts` restores into the current schema as the sample rows. With a throwaway schema version 2 (renamed field, new table), the same file restores through the real migrations, with the index working and no temporary database left
  - FR-10.e verified: `src/shell/backupHint.test.tsx` tests the 30-day and 7-day rules, the first open standing in for a missing backup, unreadable dates, and on screen: the link to Settings, calm words with no number, dismissal, and no return on the next open in the same week
  - FR-10.a still holds: T-19's tests pass, and a restored database exports the same rows again
  - mutation checks, each restored: the replace outside a transaction, no upgrade of older files, no safety file, the hint never noting when it was shown, and duplicate keys not checked each make 1 to 4 named tests fail. The tests were run first and failed because the modules did not exist yet
  - `npm run check` (350 tests), `npm run e2e` (40) and `npm run e2e -- backup` (6) pass. `npm run e2e:upgrade` not run (no schema change; CI runs it before a deploy). No new dependencies
  - looked at by hand: screenshots of the built app at Pixel 7 size, light and dark, of the hint on Today and the restore step in Settings. The file chooser keeps the browser's own look
  - unverified on the phone: choosing a file from Downloads in the installed app, and the hint after 30 days. T-17's check covers a restore on a desktop browser
  - independent check: not required (Lite)

### T-15 — Calm-language, privacy and accessibility checks
- Status: done
- Why: NFR-6, NFR-3, NFR-2
- Depends on: T-7, T-10, T-11, T-14
- Do: the banned-words check over all on-screen text; a colour rule check for unfinished items; automated accessibility checks of every main screen in light and dark appearance; an end-to-end test that fails on any network request after load; a keyboard pass on the computer.
- Done when: [x] NFR-6.a, NFR-6.b, NFR-3.a, NFR-3.b, NFR-2.a and NFR-2.b hold in automated checks; [x] NFR-6.c checked by reading all text once
- Verify: `npm run check`; `npm run e2e`
- Size: M · Model: standard
- Evidence (2026-12-18):
  - NFR-6.a verified: `src/content/calmText.test.ts` reads every string and JSX text in the app's source, the library, the manifest and `index.html`, and finds no banned word and no warning sign
  - NFR-6.b verified: `src/styles/calmColours.test.ts` finds no red, orange or amber colour in the stylesheets (the sky's star colours, only ever on tried things, are left out) and no colour set by a screen itself
  - NFR-3.a verified: `e2e/accessibility.spec.ts` runs axe (@axe-core/playwright 4.14.1, a new development dependency, approved by the owner) on Today, Today with the timer, Ideas, Journey, Settings, the questions and own things, in light and dark, on desktop Chrome and Pixel 7, with panels and forms open: no serious or critical issue, contrast included
  - NFR-3.b verified in emulation: on desktop Chrome every visible control on those screens is reached with Tab and shows a focus ring (on a date field's calendar button, Chrome's own box); axe finds no unlabelled control; with the base font size at 24 px every text grows 1.5 times with no sideways scrolling. The font size on the real phone is unverified (T-17 can note it)
  - NFR-2.a and NFR-2.b verified: `e2e/privacy.spec.ts` uses every feature on both profiles with no request after load, and everything loaded before came from the app's own address
  - NFR-6.c verified: all on-screen text read once; no health, mental-health or therapy promise
  - mutation checks, each restored: a red colour, a banned word, pale muted text, an unlabelled field, a button out of the keyboard's reach and a request on each change each make its check fail
  - `npm run check` (358 tests) and `npm run e2e` (73 pass, 1 skipped: the keyboard test on the phone profile) pass. `npm audit --omit=dev` reports 0 vulnerabilities. No app code changed; `vite.config.ts` only lets tests read the stylesheets
  - independent check: not required (Lite)

### T-17 — Install on the phone and first-week trial
- Status: done (2026-12-18)
- Why: NFR-1, NFR-4, G-1, G-3, A-4, Q-4
- Depends on: T-15, T-18
- Do: Owner: use the installed app, which each deploy keeps up to date, for a week once T-15 is done, and report. Record the offline check of the whole app, the persistent-storage status after the week, the time from tap to today, the time to choose on the first day, and the G-1 first-week measure, read from the opened days of days 1 to 7 in a backup file (D-23).
- Done when: NFR-1.b holds on the device for the whole app; NFR-4.a and FR-4.e are measured; A-4 is confirmed or corrected after a week of use; the G-1 first-week measure, counted over days 1 to 7, is recorded; Q-4 is answered
- Verify: the owner's report, recorded as evidence
- Size: S · Model: standard
- Progress (2026-12-18, owner-reported as "All passed" for that day's checks; no figures given): NFR-1.b on the device for the whole app (airplane mode); NFR-4.a, Today in under 2 seconds; A-4, storage still shown as kept safe (the week-later check is open); a backup exported and restored on the phone and in a desktop browser; the G-1 first-week check passed, the opened dates and count not yet given. Open: FR-4.e (timed the next morning), A-4 and Q-4 (2026-12-25), the G-1 count.
- Changed 2026-12-03: the install, NFR-1.a on the device and the first checks of A-3 and A-4 moved to T-18 (D-20); this task keeps the first-week trial.
- Changed 2026-12-03: the G-1 measure covers days 1 to 7, counted from the first open recorded by T-7, not the trial week, and is read from the stored opened days (D-23). Previously: "the days opened" during the trial week.
- Evidence (all owner-reported, 2026-12-18):
  - NFR-1.b on the device for the whole app, NFR-4.a (Today in under 2 seconds), a backup exported and restored on the phone and in a desktop browser: passed, as in the progress line above; no figures given
  - FR-4.e: opening the app to having picked something took under 2 minutes on the phone; no exact figure given
  - G-1 first-week measure: the app was opened on 5 or 6 of days 1 to 7 (2026-12-03 to 2026-12-09), so at least 5 of 7 is met; the exact dates were not given
  - A-4: Settings still shows the storage as kept safe, 15 days after the install, so the check after a week of use is made today and not on 2026-12-25
  - Q-4: the greeting inside the app is enough; no outside reminder
  - not covered here: the calm rating at the 2-week check (G-1) and G-2, which belong to the weekly reviews and the goal checks

### T-21 — Language mechanism, English only
- Status: done (2026-12-18)
- Why: FR-11, D-36
- Depends on: T-15
- Do: move all on-screen text of every place into a typed English message catalog, with plurals through `Intl.PluralRules` and dates through `Intl.DateTimeFormat` in the chosen language (replacing the fixed `en-GB` formats and the hand-made plural in `src/sky/sky.ts`). Add the `language` settings key, the device-language rule of FR-11.a behind a list of offered languages that holds only English for now, the `lang` attribute on the page, and a language choice in Settings that is shown only when more than one language is offered. The calm-text check (T-15) reads the catalogs instead of the source text. The backup import accepts the new settings key. The library gets a place for the text of each language, keyed by idea ID.
- Done when: [x] in English every place looks and reads exactly as before (all existing component and end-to-end tests pass unchanged, apart from where they read text); [x] a test language added only in a test switches every place at once and keeps picks, a running five minutes, an unfinished interview and a half-filled form (FR-11.b); [x] the language is kept across a restart and a backup round trip; [x] the first screen shows no flash of another language (FR-11.a); [x] NFR-6.a reads every catalog; [x] no schema change, `npm run e2e:upgrade` passes; [x] regression: the Today, Ideas, Journey, interview, own things and Settings journeys of the existing end-to-end tests pass
- Verify: `npm run check`; `npm run e2e`; `npm run e2e:upgrade`
- Size: L · Model: standard
- Evidence:
  - English reads as before: verified. All earlier component and end-to-end tests pass; the one change is that the library test reads an area's name from the catalog
  - a test-only language switches every place and keeps picks, five minutes, an unfinished interview and a half-filled form: verified (`src/i18n/language.test.tsx`, a language that marks every line)
  - kept across a restart and a backup round trip: verified (same file; `src/data/backupImport.test.ts` now carries the setting)
  - no flash of another language: verified in component tests (nothing is shown until the choice is read). With one language offered the app renders at once
  - NFR-6.a reads every catalog: verified (`src/content/calmText.test.ts`, which now also fails on text written outside the catalogs)
  - no schema change, upgrade keeps every row: verified (`npm run e2e:upgrade` from live `bf08aee`, 4 passed)
  - journeys of the existing end-to-end tests: verified (`npm run e2e`, 73 passed, 1 skipped)
  - checks run: `npm run check` (372 tests passed), `npm run e2e`, `npm run e2e:upgrade`. Four deliberate breaks of the code were each caught by the new tests
  - independent check: not required (Lite)
  - note: size L was built as one task in one session. The new tests were written after the code

### T-22 — Polish screens
- Status: done (2026-12-18)
- Why: FR-11, NFR-6, NFR-3, D-36
- Depends on: T-21
- Do: the Polish catalog for every place, gender-neutral and in the calm tone of the English; Polish greeting lists with no shared line; Polish area, energy and time names; the Polish banned-word list with inflected forms, used by the calm-text check for the Polish catalog. Polish stays off the offered list.
- Done when: [x] the type check shows the Polish catalog is complete; [x] with Polish switched on in the tests, every place's text, dates ("18 grudnia 2026") and plurals (1, 2, 5 and 22 stars) are Polish (FR-11.c); [x] NFR-6.a passes for Polish; [x] the accessibility checks of T-15 pass in Polish, light and dark, desktop and Pixel 7, with the large font size and no sideways scrolling (NFR-3); [x] the page reports `lang="pl"`; [x] no gendered address in the Polish text (FR-11.e, read once)
- Verify: `npm run check`; `npm run e2e`
- From T-21: the catalog is `src/i18n/catalogs/pl.ts`, typed as `Messages`, and needs its banned list in `calmText.test.ts`. The word match in `src/content/bannedWords.ts` uses `\b`, which does not treat Polish letters as parts of a word, so the Polish list needs its own matching. Counts such as minutes need `plural` from `src/i18n/plural.ts`
- Size: M · Model: standard
- Evidence:
  - the Polish catalog is complete: verified (`src/i18n/catalogs/pl.ts` is typed as `Messages`; `tsc -b` passes)
  - every place, dates and plurals are Polish: verified (`src/i18n/polish.test.tsx`: no English line on any place, "18 grudnia 2026", 1, 2, 5 and 22 stars). Built-in ideas stay English until T-23
  - NFR-6.a passes for Polish: verified (`calmText.test.ts` checks `pl.ts` against the Polish list; `bannedWords.test.ts` covers inflected forms)
  - accessibility in Polish, light and dark, desktop and Pixel 7, large font, no sideways scrolling: verified (`e2e/accessibility.spec.ts` now runs in both languages; keyboard reach on desktop)
  - `lang="pl"`: verified (component test and end-to-end)
  - no gendered address: verified (read once while writing; a test also refuses second-person past forms). The owner's review is in T-23
  - checks run: `npm run check` (411 tests passed), `npm run e2e` (104 passed, 2 skipped)
  - independent check: not required (Lite)
  - note: the `polish-preview` build mode offers Polish for the end-to-end checks, served from `dist-polish` on port 4174. The normal build holds no Polish text (checked in `dist/`)

### T-23 — Polish ideas, owner review and turning Polish on
- Status: done (2026-12-18)
- Why: FR-11, FR-2, NFR-6, D-36
- Depends on: T-22
- Do: the Polish title, tiny first step and door of every built-in idea, keyed by ID, with a test that each ID has them and that they pass the Polish banned list. A script writes the review file (every Polish line and idea beside the English) outside `docs/`, ignored by git. Owner: read it in one sitting and report changes; apply them. Then add Polish to the offered languages, so a Polish device opens in Polish and Settings shows the choice.
- Done when: [x] every built-in idea has Polish text (test); [x] an edited built-in idea shows the owner's fields in both languages and Polish in the untouched ones (FR-11.d); [x] own ideas, tasks and reflections show as typed in both languages; saved, hidden, picked and tried ideas match (FR-11.d); [x] the owner reviewed the Polish and their changes are in; [x] with a `pl-PL` browser the app opens in Polish, with any other it opens in English, and Settings switches both ways (FR-11.a, FR-11.b, end-to-end on desktop Chrome and Pixel 7); [x] a backup made in Polish restores in English and back; [x] `npm run e2e:upgrade` passes; [x] on the phone: the app opens in Polish (owner-reported)
- Verify: `npm run check`; `npm run e2e`; `npm run e2e:upgrade`; the owner's review and phone check
- Size: L · Model: standard
- Evidence:
  - every built-in idea has Polish text: verified (`src/library/pl.ts`, 162 ideas; `src/library/pl.test.ts` checks every ID, the length limits, the Polish banned list and no gendered address)
  - an edited idea, own text, and saved, hidden, picked and tried ideas in both languages: verified (`src/i18n/polish.test.tsx`)
  - a backup made in Polish restores in an English app and back with every row the same: verified (same file)
  - the owner reviewed the Polish: owner-reported 2026-12-18, no changes, after the native-wording pass below (`npm run review:polish` writes `polish-review.md`, ignored by git)
  - native-wording pass (2026-12-18, at the owner's request): two Polish editors and a judge per part read every line against the English; about 235 lines reworded in `src/i18n/catalogs/pl.ts` and `src/library/pl.ts` (the translated "Może prowadzić do" opening of the door lines is gone, short confirmations read "Dodano", "Zapisano"). `npm run check` (421 tests) and `npm run e2e` (112, 2 skipped) pass; `npm run e2e:upgrade` not run again (text only, no schema change). The review file was written again
  - second native-wording pass (2026-12-18, the owner found the text still far from native in places): each part was written again in Polish from the English without looking at the old text, the old text was criticised line by line, a judge and a Polish-only reader chose, and Claude edited the result by hand. About 190 idea lines and 60 screen lines changed. The stand-alone "Może zachęcić do…" door lines are gone, "jest w porządku" and "Teraz nie udaje się…" too; energy reads Niska, Średnia, Wysoka; "Twoje sprawy" is now "Własne sprawy", "Pamięć" is "Przechowywanie danych". `npm run check` (421 tests) and `npm run e2e` (112, 2 skipped) pass; `npm run e2e:upgrade` not run (text only, no schema change). `polish-review.md` was written again; the owner read it and reported no changes (owner-reported 2026-12-18)
  - a `pl-PL` browser opens in Polish, others in English, Settings switches both ways: verified on the normal build, desktop Chrome and Pixel 7 (`e2e/language.spec.ts`; `OFFERED_LANGUAGES` now holds both, and the `polish-preview` build is gone, so the Polish accessibility checks run on the normal build too). `npm run check` (421 tests) and `npm run e2e` (112, 2 skipped) pass
  - upgrade keeps every row: verified with Polish on (`npm run e2e:upgrade` from live `de58f35`, 4 of 4)
  - on the phone the app opens in Polish: verified on the phone after the deploy of `b721a0e` (owner-reported 2026-12-18: "checked on the phone, all good")
  - checks run: `npm run check` (421 tests passed); `npm run e2e` (110 passed, 2 skipped, 2 failed on a mistake in the new test, which then passed with `npm run e2e -- language`, 8 of 8)
  - independent check: not required (Lite)

### T-24 — Tidy every screen
- Status: done (2026-12-18)
- Why: NFR-3, NFR-6, G-1 (owner's request 2026-12-18: every screen should look tidy and smooth and read as easily as possible)
- Depends on: T-22 (the Polish text sets the longest labels)
- Do: look at every screen in the real app, at phone width (412 px) and on the computer, light and dark, in Polish and English: Today (picks, own things, the surprise, "I'm stuck", the five minutes), Ideas (list, filters, the form), Journey (night sky, history, saved ideas, "Your journey so far"), Settings, the interview and the own things page. Write down what looks untidy or reads badly, then fix it in the shared styles and, only where needed, the markup: one set of spacing, heading, button, card and form rules instead of patches per screen. The calm look, the colour tokens and both appearances stay. No text changes beyond what a layout fix needs, no requirement, behaviour or schema change, no new dependency.
- Done when: [x] every screen listed was reviewed in both languages, both appearances and both widths, and the findings are written in the evidence; [x] each finding is fixed or listed as left alone with the reason; [x] before and after screenshots of every screen were shown to the owner; [x] the accessibility checks pass in both languages, light and dark, with the large font size, keyboard reach and no sideways scrolling (NFR-3.a, NFR-3.b); [x] with "reduce motion" on nothing moves beyond a fade (NFR-3.c); [x] no red or warning colour was added (NFR-6.b) and the catalogs are unchanged; [x] regression: the Today, Ideas, Journey, interview, own things, Settings and backup journeys of the end-to-end tests pass
- Verify: `npm run check`; `npm run e2e`
- Size: M · Model: standard
- Evidence:
  - reviewed: verified. 64 screenshots before the change (8 screens: Today with "I'm stuck" open, Today with the five minutes, Ideas, the idea form, Journey with "Your journey so far" open, Settings with a restore file chosen, the interview, own things with a routine being edited; each in Polish and English, light and dark, 412 px and 1280 px), from the built app with sample rows
  - findings, all fixed: (1) "I'm stuck" sat on a row of its own under every card's buttons, so each Today card was two rows of buttons high; it is now in the same row, and what it opens takes the full width under the row. (2) On a pick, "Done", "Other options" and the opened choices were out of line; the opened choices now take their own row. (3) The date on Today sat under the backup hint, away from the greeting; the hint now comes after the date. (4) Sections had three different distances and two heading rules; now one distance (`--space-6`) and one heading rule on every screen. (5) Button rows had four different gaps and stray margins (Settings, the backup hint, the restore step); now one row rule. (6) "Choose File" was the browser's plain button; it now looks like the other quiet buttons. (7) Legends ("When", "Weekdays", the interview question) were 2 px right of the fields; now flush. (8) The seven weekday rows filled a whole screen; now two columns on the phone and three on the computer, one column again at a large font size. The interview and language choices use two columns on the computer. (9) A chosen radio or checkbox row looked like the others; it is now tinted. (10) "Low energy today" looked like another card; it is now a plain tick above the ideas. (11) A long label that wraps inside a button or choice row touched the edges; buttons and rows now keep padding above and below. (12) Text fields, lists, the date field and the text area had four separate rules; now one. (13) The editing form inside a card had extra space on top. (14) History lists used hollow bullets and saved ideas filled ones; now the same. (15) "Your journey so far" was indented from its text; now flush. (16) Panels that open ("I'm stuck", other options, the restore step, the five minutes, an editing form) appeared abruptly; they now fade in, and buttons, fields and choice rows change colour softly on hover. (17) The app name competed with section headings; it is a size smaller
  - left alone: text sizes and colours (contrast already passes, and the tokens stay); the order and wording of every screen; the 162-idea list on Ideas is long but unchanged (no requirement asks for paging)
  - before and after screenshots: 64 pairs made and nine comparison sheets shown to the owner in the session (kept outside the repository)
  - accessibility in both languages, light and dark, keyboard reach, large font, no sideways scrolling: verified (`e2e/accessibility.spec.ts`, part of `npm run e2e`, desktop Chrome and Pixel 7)
  - reduced motion: the shell is verified by `e2e/shell.spec.ts` (NFR-3.c); the new panel fades use the opacity-only `gd-fade`, and the hover changes are transitions, which `tokens.css` limits to opacity under "reduce motion" (read in the code, not tested on their own)
  - no red or warning colour, catalogs unchanged: verified (`src/styles/calmColours.test.ts` passes; it caught a `color-mix()` hover colour, which was removed; `git diff` shows no change under `src/i18n/` or `src/library/`)
  - regression journeys: verified (`npm run e2e`, 112 passed, 2 skipped)
  - checks run: `npm run check` (421 tests passed), `npm run e2e` (112 passed, 2 skipped). `npm run e2e:upgrade` not run (styles and markup only, no schema change)
  - changed files: `src/styles/app.css` (the shared rules, described in a comment at its top), `src/today/TodayPage.tsx` and `src/App.tsx` (where "I'm stuck" and the backup hint sit), `src/tasks/TasksPage.tsx` (one class name). No new dependency
  - independent check: not required (Lite)
  - the owner saw the before and after sheets and asked for the commit, the merge and the push (2026-12-18). Seen on the phone after the deploy of `b721a0e`: all good (owner-reported 2026-12-18)

### T-25 — Update the development tools
- Status: done (2026-12-18)
- Why: NFR-2 (follow-up from the 1.0.0 gate report; owner's request 2026-12-18)
- Do: apply the security fixes that stay inside the allowed version ranges, and judge what is left. No app code change and no forced downgrade.
- Done when: [x] no critical or high finding is left; [x] each remaining finding is explained; [x] all checks pass on a clean install; [x] the built app is unchanged
- Verify: `npm audit`; `npm run check`; `npm run e2e`; `npm run e2e:upgrade`
- Size: S · Model: standard
- Evidence:
  - fixed with `npm audit fix`, lock file only: cross-spawn 7.0.6 → 7.1.2 (critical, Windows), terser 5.51.2 → 5.51.4, minimatch 11.0.9 → 11.0.18 and its helper @isaacs/nonrecursive-glob-match 1.1.0 → 1.1.9
  - left: 4 moderate findings in one chain, vite-plugin-pwa 2.0.0 → workbox-build 7.4.1 → glob 11.1.0 → minimatch 10.2.6. Both packages at the top of the chain are at their newest release. Read in the code: workbox-build calls `globSync` on `dist/` with our own fixed patterns, with no abort signal, no `escape()` and no outside input, so the flaws cannot be triggered here. Forcing glob 15 under workbox-build was left out, because workbox-build does not support it
  - checks run after `npm ci`: `npm run check` (421 tests passed), `npm run e2e` (112 passed, 2 skipped), `npm run e2e:upgrade` from the live build (4 passed). The first end-to-end run had one failure, a crashed browser tab ("Target crashed") in the light Today check; that test then passed 10 of 10 and the full run passed
  - built app unchanged: verified. The main script equals the live one apart from the build time marker
  - independent check: not required (Lite)

### T-26 — A calm screen when a page crashes
- Status: done (2026-12-18)
- Why: NFR-5, NFR-6, D-38 (follow-up from the 1.0.0 gate report; owner's request 2026-12-18)
- Do: an error boundary around each page and one around the frame, and one crash screen in both languages with a backup export and a reload. No schema change, no new dependency.
- Done when: [x] NFR-5.d holds in component tests and in the built app; [x] the export holds every row, a damaged one too; [x] a failed export is said calmly and can be tried again; [x] the screen passes the accessibility checks in both languages, light and dark; [x] regression: all other end-to-end tests and the upgrade test pass
- Verify: `npm run check`; `npm run e2e`; `npm run e2e:upgrade`
- Size: S · Model: standard
- Evidence:
  - NFR-5.d verified: `src/shell/CrashScreen.test.tsx` (6 tests, written first) and `e2e/crash.spec.ts` on desktop Chrome and Pixel 7. The crash is a real one: an own thing whose stored day is not a date, which a restored file can hold
  - accessibility verified: the crash screen joined the screens of `e2e/accessibility.spec.ts`, including keyboard reach and the large font size
  - checks run: `npm run check` (427 tests passed), `npm run e2e` (122 passed, 2 skipped), `npm run e2e:upgrade` from the live build (4 passed)
  - looked at in English light and Polish dark at phone size
  - unverified: the boundary around the frame in `main.tsx` has no test of its own; it uses the same two components. The Polish wording was shown to the owner, who then approved the release (2026-12-18)
  - independent check: not required (Lite)

### T-27 — "Start here" instead of "I'm stuck"
- Status: done (2026-12-18)
- Why: FR-6.a, NFR-6, D-39 (owner's request 2026-12-18)
- Do: the new button words in both languages, the step alone in what it opens, and the tests, user guide and its picture to match. No schema change, no new dependency, no change of behaviour.
- Done when: [x] the button reads "Start here" / "Zacznij tu" on the surprise, picks, own things and suggestions, and opens the step alone; [x] no on-screen text says "I'm stuck" or "Trudno mi zacząć"; [x] regression: the five minutes and the prompt for a missing step work as before
- Verify: `npm run check`; `npm run e2e`
- Docs to update: `docs/user-guide.md` (When you are stuck, and the picture of Today), `docs/technical.md` (the `stuck/` row)
- Size: S · Model: standard
- Evidence:
  - FR-6.a verified by `src/stuck/stuck.test.tsx`, `src/i18n/polish.test.tsx` and `src/i18n/language.test.tsx` with the new words: 15 tests failed before the change and pass after it
  - looked at on the production build at phone size, light, in English and Polish, with the button open on the surprise, a pick and the suggestions
  - old words: a search of `src`, `e2e`, `scripts` and the guides finds none
  - checks run: `npm run check` (427 tests passed), `npm run e2e` (122 passed, 2 skipped). `npm run e2e:upgrade` not run here (no schema change; it runs before each deploy)
  - independent check: not required (Lite)

## Checks

- Every task: `npm run check` (format check, lint, type check, unit and component tests), and `npm run e2e` where the task names it.
- Before deploying: `npm run build` and `npm run e2e` against `npm run preview`, including the offline, no-network and accessibility checks.
- On every push to `main` (T-16): the workflow runs `npm run check` and `npm run e2e` before it publishes. From T-20 on, it also runs the upgrade test from the live build (NFR-5.c, D-25). If that test fails, or the live build cannot be found, nothing deploys.
- Every task that adds a schema version: T-20 is done, the new version's sample rows are in the shared fixture, and `npm run e2e:upgrade` passes before the push (D-16, D-25).
- Whenever the workflow changes: it still meets D-24 (permissions per job, every action pinned to a commit hash with its release comment, the workflow-level queue, a deploy job that runs no code).
- By hand, on the phone: install and the shell in airplane mode (T-18); export a backup, find the file and copy it off the phone (T-19), then again from time to time until T-14 brings the hint; then, in T-17, airplane mode with the whole app, a full day (morning picks, "I'm stuck", evening reflection), export a backup and import it in a desktop browser.
- From T-21 on (D-36): every new on-screen text goes into the message catalogs, in both languages once T-22 is done, and passes the calm-text check of each language.
- Weekly, from T-18 on (D-26): the owner turns the note on the phone into change requests with `/brief change`, and from day 1 on records the week's calm rating (G-1). One line per review under Recent in `docs/STATE.md`.
- After 1, 2, 4 and 6 weeks, counted from day 1 (the first open recorded on the phone, D-23): read the goal measures of G-1 and G-2 from the journey view or, until T-11, the backup file.

## Gate report — release 1.0.0, 2026-12-18

- Verdict: pass with follow-ups. The owner approved the release on 2026-12-18
- Checks run on version 1.0.0: `npm run check` → passed · `npm run e2e` → 112 passed, 2 skipped · `npm run e2e:upgrade` from the live commit `c51db75` → 4 passed · traceability check → OK, with 4 warnings about the layout of the T-21 to T-24 evidence
- Confirmed in the running product: the main tasks in `docs/user-guide.md` were followed in the production build with a throwaway Playwright script (Pixel 7 size, English): first open and skip, pick, done, the limit of three, carry, shrink, let go, other ideas, low energy, stuck and the five minutes, own things, the evening question, ideas (draft, edit, bring back, hide), Journey, export, the four refusals, restore with its safety file, and offline
- Security: no secret in the repository; `npm audit --omit=dev` → 0 vulnerabilities; the development tools have 6 (1 critical, in `cross-spawn` on Windows), accepted as a follow-up because none of them is in the shipped app
- Rollback: revert the commit and push to `main`; the schema is unchanged at version 1. Roll back if the app does not open, or if saved data does not show after the update
- Unverified: Chrome's install wording on Android in the user guide (the owner can check); the 2-week calm rating (G-1) and G-2, which belong to the goal checks
- Follow-ups, not yet tasks: a calm screen when a page crashes; updates to the development tools and a way to hear about them
- Retrospective: keep the upgrade test before each deploy. Change: the README had gone stale on Dexie and the deploy steps, so each release re-checks it
