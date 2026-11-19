# Idea brief — Gentle day planner

Updated: 2026-11-19 · Written with Brief 1.1.0 · Input for Blueprint: approved Blueprint documents win over this file.

## In short

A calm personal day planner for one person who likes a quiet pace. Each day it suggests a few small, pressure-free things to try: new ideas, hobby tasters, small personal-development steps and "doors" to new opportunities. It helps them get past procrastination with tiny first steps. It is something they want to open every day because it is gentle, a little surprising and quietly rewarding, never because it nags or keeps score.

## Start

- **Idea** `[stated]` — A personal app that plans a light day and suggests small things to try and grow from, without pressure, with an optional, skippable short interview to personalise it.
- **People** `[stated]` — Just the owner, one person. The owner chose "Just me".
- **Problem** `[assumed]` — Starting things is hard, and so is deciding what to do with free time or how to grow. Ordinary to-do apps feel like pressure (overdue lists, streaks, red badges), and generic self-help advice does not suit a quiet person. Today they probably rely on memory, scattered lists or nothing at all.
- **Kind** `[stated]` — An app used on the phone and the computer, installable on the phone's home screen from the browser, with no app store. This is the owner's choice of "Phone and computer". It is not an AI application in the first version (see Outside services).
- **Exists already** `[stated]` — Nothing: the project folder `D:\Projects\AI\day-planner` is empty.
- **Owner experience** `[stated]` — Experienced: the owner chose "Experienced, read code".
- **Owner involvement** `[stated]` — Reads and writes code.
- **Claude Code** `[stated]` — Desktop app (Code tab) on Windows 10, with PowerShell 5.1 as the main shell and Git Bash available, as recorded in the owner's global `CLAUDE.md`.
- **Languages** `[assumed]` — Conversation, documents, code, commit messages and on-screen text in English, the language of the request.
- **Commit policy** `[stated]` — Ask before each commit: the owner's global `CLAUDE.md` says "Commit only when I ask", and never push without asking.
- **Engineering conventions** `[stated]` — From the owner's global `CLAUDE.md`:
  - Conventional Commits with a short imperative summary, one logical change per commit
  - A short-lived branch for anything non-trivial, never working directly on main
  - Strict typing without escape hatches, small single-purpose functions, comments that explain why
  - Every behaviour change comes with tests, and the tests, type check and linter run before a task counts as done
  - Cross-platform scripts with no bash-only commands in package scripts, and `.gitattributes` with `* text=auto eol=lf`
  - Formatter, linter, type checking and a test runner from day one, and current stable versions checked from official sources
- **Budget** `[open]` — The owner set $0 a month for AI for now. Is any other running cost acceptable, for example for hosting? Default: $0 a month in total, so it is served from a free host, and building it costs nothing beyond the existing Claude subscription.
- **Deadline** `[assumed]` — None.
- **Platform** `[open]` — Which phone do you use, Android or iPhone? It matters for reminders from an app installed from the browser. Default: both must work, with the owner's phone tested first. On the computer, a current desktop browser on Windows 10.
- **Hosting** `[assumed]` — A free host for static sites, so the phone can install the app over a secure connection. The app keeps no data on the host. Which host is Blueprint's choice. The accounts the owner already has are not known.
- **Data and privacy** `[assumed]` — Personal but not sensitive data: interview answers (interests, energy, available time), own tasks, the ideas tried, saved or skipped, and one-line reflections. Everything stays on the phone (the owner chose "Phone first, sync later"), with an export file as a backup. Nothing leaves the device, and there is no tracking or analytics.
- **Accounts and roles** `[n/a]` — No accounts and no sign-in: one person, and the data lives only on their own device.
- **Money** `[n/a]` — It takes no money: a personal tool for its owner.
- **Outside services** `[stated]` — None in the first version: the owner chose $0 for AI for now, so suggestions come from a built-in library. An optional AI "inspire me" feature is planned for later, with a hard monthly spending cap.
- **Expected life** `[assumed]` — A personal tool used every day for months or years, growing in small steps.
- **Manage without code** `[assumed]` — The owner can add, edit and hide ideas in the library, and change the reminder time and the interview answers, from inside the app.
- **Worries** `[assumed]` — None stated in words. Read from the idea: the app must never create pressure or guilt, and it must stay interesting enough to open every day without nagging.
- **Track** `[assumed]` — Lite: one person, no accounts, no money, nothing sensitive, nothing leaves the device, and the first version has ten capabilities. It would become Standard if friends or the public used it, if data synced through an online service, or if AI suggestions sent personal answers to a provider.

## Spec

- **Users and situations** `[assumed]` — The owner, who wants an easier start on things and to grow in any direction at their own pace. Mostly on the phone: a short look in the morning or after a gentle reminder, a moment during the day to start something, and a minute in the evening to reflect. Sometimes on the computer to browse ideas. A skilled computer user. Not for teams, coaches or anyone who wants strict scheduling, productivity scores or social challenges.
- **Value** `[assumed]` — Every day it offers a few small, varied, well-sized things worth trying, and makes starting one feel easy and safe, with no overdue lists, no streaks to break and no guilt for skipping.
- **Success** `[assumed]`
  - The owner opens it on at least 5 of the first 7 days after installing it, without feeling pushed. Checked after the first week.
  - Seeing today and choosing something takes under 2 minutes. Checked on the first day of use.
  - Within 4 weeks, the owner has tried at least 8 different ideas from at least 3 different areas of life. Checked after 4 weeks.
  - Within 6 weeks, at least one new hobby, habit or opportunity has been kept up for 2 weeks or more. Checked after 6 weeks.
  - At the 2-week check, the owner rates how calm the app feels at 4 out of 5 or higher, and nothing in it has shown a count of missed days or overdue items.
- **First version** `[assumed]`
  - An optional short interview of about five questions (interests, energy, time usually free, areas to explore, things to avoid) that can be skipped or redone at any time
  - A built-in library of small ideas across many areas (body, mind, creativity, learning, skills, nature, home, gentle social steps for introverts, career and new opportunities), each with a rough time, an energy level and a tiny first step
  - A daily surprise card: one new idea, hobby taster or "door" each day, to try, save for later or skip without guilt
  - A today page with up to three small things the owner picks, from suggestions or their own, and no overdue pile: unfinished items can be carried over, shrunk or let go
  - Own tasks and small routines the owner adds alongside the suggestions
  - Help when stuck: turn a task into its tiniest first step, a "just five minutes" start, and lighter swaps for low-energy days
  - A quiet growth picture (a garden, a map or a constellation) that grows as things are tried and never wilts or resets on missed days
  - One gentle reminder at a time the owner chooses, easy to turn off, never repeated as nagging
  - A tiny reflection at the end of the day, one line, and a calm history of what was tried, saved and enjoyed
  - Export and import of a backup file, with an occasional gentle hint to make one
- **Later** `[assumed]`
  - AI "inspire me" ideas with a hard monthly cap: when the owner sets a budget above $0
  - The same plan and history on the phone and the computer: when the owner misses it, accepting an online service and a sign-in
  - Gentle multi-week hobby paths, small steps that build on each other: when single ideas start to feel too scattered
  - A weekly look back that celebrates what was tried: when the history holds a few weeks of entries
  - Linking to a calendar: when the owner wants planned things to appear next to appointments
  - More interface languages: when someone else needs it
- **Not doing** `[assumed]`
  - Streaks, points, levels, leaderboards and "you missed X days": they create the pressure the owner wants to avoid
  - Hour-by-hour scheduling and time blocking: it is a light daily plan, not a strict calendar
  - Social features, sharing and accounts: one person, and the app is meant to stay quiet
  - An app-store app: the owner chose an app installed from the browser, with no store fees or reviews
  - Ads, tracking and analytics: private by design
  - Therapy, coaching or medical advice: it suggests small activities and does not treat anything
- **Journeys** `[assumed]`
  - First open: the owner installs it on the phone and opens it, is offered the short interview, answers or skips it, and lands on today with a first surprise card and a few suggestions. Goes wrong: the interview is skipped, so suggestions are varied and general and the interview can be taken later; the app is closed halfway through the interview, so the answers given so far are kept; the phone is offline, so everything still works.
  - An ordinary morning: the gentle reminder comes, or the owner opens the app themselves, sees the surprise card, picks up to three small things and sees the first tiny step of each. Goes wrong: nothing fits, so the owner asks for other suggestions a few times and then sees that a rest day is fine too; energy is low, so lighter swaps are offered; the reminder is ignored, so it does not repeat; notifications are blocked on the phone, so the app explains how to allow them or carries on without them.
  - Getting unstuck: the owner is putting a task off, taps "I'm stuck", gets the tiniest first step or a five-minute start, and marks it done or lets it go. Goes wrong: the same item is carried over many times, so the app gently offers to shrink it, park it or drop it, and never shows it in red or counts the days.
  - Exploring: on the computer or the phone, the owner browses the library by area, energy or time, saves ideas and adds their own. Goes wrong: an idea is a duplicate or does not suit them, so it can be hidden for good; an own idea is half-written, so it is kept as a draft.
  - Evening: the owner answers a one-line reflection and sees the growth picture change a little. Goes wrong: several days are missed, so the picture stays as it was and the app welcomes them back without comment; the reflection is left empty, which is fine.
  - Backup and new phone: the owner exports a backup file and later imports it on a new or reset phone. Goes wrong: the phone is lost without a backup, so the data is gone, which is why the app hints at backups now and then; the file is from an older version or damaged, so the app says so clearly and changes nothing.
- **Roles and permissions** `[n/a]` — One person with full control, and no accounts or administrators.
- **Content and data** `[assumed]` — Goes in: interview answers, picks for today, own tasks, routines and ideas, done, carried-over, saved, skipped and hidden marks, one-line reflections, and the reminder time. Comes out: the backup file, which also lets the owner read their own data. The starting library of ideas, at least 150 small ideas spread over the areas above, is written during the build and can be edited in the app. There is no existing data to bring in.
- **Quality** `[assumed]` — Works fully offline once installed. Opens and shows today in under 2 seconds on an ordinary phone. Accessible: sufficient contrast, readable font sizes that follow the phone's settings, labels for screen readers, keyboard use on the computer, and respect for "reduce motion". Light and dark appearance. English interface. Private: no tracking, no analytics, nothing sent anywhere. Data must not be lost on an update.
- **Constraints** `[stated]` — No legal or contractual obligations: a personal tool. No app store and no AI spend in the first version, as the owner chose. The engineering conventions in the owner's global `CLAUDE.md` apply.
- **Sensitive ground** `[assumed]` — None that needs a qualified person: one person's own data, kept on their own device. Because it touches wellbeing, its wording avoids health or therapy claims, and it would need a review of privacy duties before anyone else used it.

## UX

- **Look and feel** `[stated]` — Calm and cozy: soft colours, gentle illustrations, warm and unhurried wording, like a quiet notebook. The owner chose this.
- **Main device and place** `[assumed]` — The phone, held in one hand, at home in the morning, during a break, and in the evening. Sometimes the computer at a desk, for browsing ideas.
- **First run** `[stated]` — An optional, skippable short interview, as the idea says, followed by today with a first surprise card, so that there is something nice to see even before any data exists.

## Changes

None yet.
