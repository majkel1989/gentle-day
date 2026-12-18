# Gentle Day

A calm, private day planner for one person. Each day it offers a surprise idea and a few small things to
try, helps with a tiny first step, and grows a quiet constellation from what was tried. There are no
streaks, no scores and no nagging. It is an installable web app (PWA) for an Android phone and a desktop
browser. All data stays on the device, it works offline, and it is served from GitHub Pages at no cost.

Open it at https://majkel1989.github.io/gentle-day/.

## Documents

- [User guide](docs/user-guide.md): how to use the app, back it up and restore it
- [Changelog](CHANGELOG.md): what each release brought
- [Technical documentation](docs/technical.md): how the code works and how to change it
- [Owner guide](docs/owner-guide.md): deploys, going back to an earlier version, and asking for work
- [Blueprint](docs/blueprint.md) and [project status](docs/STATE.md): the plan, requirements and decisions

## Stack

React 19, TypeScript 6.0 (strict), Vite 8, Vitest 5 with Testing Library, Playwright, ESLint 10 and
Prettier. vite-plugin-pwa (Workbox) makes it installable and offline, and Dexie stores the data in
IndexedDB. The reasons are decisions D-3, D-4 and D-8 in the blueprint. TypeScript stays on 6.0 because typescript-eslint does not support
TypeScript 7 yet (A-5).

## Run

Needs Node.js 24 LTS, version 24.15 or newer (jsdom 31 requires it).

```sh
npm install
npx playwright install chromium   # once, for the end-to-end tests
npm run dev                       # development server at http://localhost:5173/gentle-day/
npm run build                     # production build in dist/
npm run preview                   # serve the production build at http://localhost:4173/gentle-day/
```

## Test

```sh
npm run check   # format check, lint, type check, unit and component tests
npm run e2e     # build, then Playwright end-to-end tests (desktop Chrome and an Android phone)
npm run e2e:upgrade   # update from the live version to this one and check that no data is lost
```

Other scripts: `npm run format` (Prettier write), `npm run lint`, `npm run typecheck`, `npm test`,
`npm run test:watch`, and `npm run icons`, which regenerates the app icons in `public/` from
`public/icon.svg` (the generated files are committed).

Offline support only runs in the production build, so try it with `npm run build` and `npm run preview`.

## Deploy

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): `npm run check`,
`npm run e2e` and `npm run e2e:upgrade`, then it publishes `dist/` to GitHub Pages at https://majkel1989.github.io/gentle-day/. If a check
fails, nothing is published. The app is built for the `/gentle-day/` path, locally too. Each build also writes
`version.json` with the commit it was built from, for the upgrade test; the app never reads it. The workflow is
locked down (decision D-24 in the blueprint): every action is pinned to a commit hash, so updating one means
replacing the hash and its release comment by hand.
