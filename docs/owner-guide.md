# Gentle Day — owner guide

Status: approved 2026-12-18 · Updated: 2026-12-18

## In short

How to look after Gentle Day: what you can change inside the app, how a change reaches the phone, how to go back, and how to ask for work. Using the app is in the [user guide](user-guide.md). How the code works is in the [technical documentation](technical.md).

## Things you can change yourself

| What | Where | Safety net |
|---|---|---|
| Any idea's words, time or energy | Ideas, **Edit** | **Bring back the original**, for built-in ideas |
| Which ideas are suggested | Ideas, **Hide**; Settings, **Change your answers** | **Stop hiding**; change the answers again |
| Your own ideas, tasks and routines | Ideas; Today, **Add or change your own things** | Deleting asks twice and cannot be undone, except from a backup |
| Language | Settings, **Language** | Choose the other one |

These changes live on that one device and survive updates. To change the built-in ideas for every install, see the recipe in the technical documentation.

## Keep your data safe

- Export a backup from Settings now and then, and copy it off the phone. Always do it before clearing browser data, changing phones or uninstalling the app.
- Never put a backup file in the repository or in an issue: both are public.

## How a change reaches the phone

1. A push to `main` starts the [deploy workflow](https://github.com/majkel1989/gentle-day/actions). It runs every check, including the upgrade test from the live version.
2. If any check fails, nothing is published and the live app stays as it is.
3. If all pass, the site is updated. The phone fetches the new version when the app is opened online and switches to it once the app goes to the background. The next open says it was updated.

To see which commit is live, open https://majkel1989.github.io/gentle-day/version.json.

## Going back to an earlier version

Revert the bad commit with `git revert <commit>` and push to `main`. The earlier code then goes through the same checks and reaches the phone as an update.

One limit: once a release changes the database schema, older code cannot open the upgraded data. In that case fix forward with a new version. Versions 1.0.0 and 1.1.0 both use schema version 1, the only one so far.

## Versions

`CHANGELOG.md` lists what changed for the person using the app. Each release has a tag, such as `v1.0.0`. Tags do not deploy anything; pushes to `main` do. The numbering rule is decision D-37 in the blueprint.

## Asking for work

- See where things stand: `/blueprint`
- Ask for a feature, a change or a fix: `/brief change <request>`
- Ship the next version: `/blueprint release`
- Check the project's health, including dependency updates: `/blueprint maintain`

The weekly review and goal dates are in `docs/STATE.md`.
