# Gentle Day

A calm, private day planner for one person. Each day it offers a surprise idea and a few small things to
try, helps with a tiny first step, and grows a quiet constellation from what was tried. There are no
streaks, no scores and no nagging. It is an installable web app (PWA) for an Android phone and a desktop
browser. All data stays on the device, it works offline, and it is served from GitHub Pages at no cost.

The plan, requirements and decisions are in [`docs/blueprint.md`](docs/blueprint.md), and the project
status is in [`docs/STATE.md`](docs/STATE.md).

## Stack

React 19, TypeScript 6.0 (strict), Vite 8, Vitest 5 with Testing Library, Playwright, ESLint 10 and
Prettier. vite-plugin-pwa (Workbox) makes it installable and offline; a later task adds Dexie
(IndexedDB). The reasons are decisions D-3, D-4 and D-8 in the blueprint. TypeScript stays on 6.0 because typescript-eslint does not support
TypeScript 7 yet (A-5).

## Run

Needs Node.js 24 LTS, version 24.15 or newer (jsdom 31 requires it).

```sh
npm install
npx playwright install chromium   # once, for the end-to-end tests
npm run dev                       # development server at http://localhost:5173
npm run build                     # production build in dist/
npm run preview                   # serve the production build
```

## Test

```sh
npm run check   # format check, lint, type check, unit and component tests
npm run e2e     # build, then Playwright end-to-end tests (desktop Chrome and an Android phone)
```

Other scripts: `npm run format` (Prettier write), `npm run lint`, `npm run typecheck`, `npm test`,
`npm run test:watch`, and `npm run icons`, which regenerates the app icons in `public/` from
`public/icon.svg` (the generated files are committed).

Offline support only runs in the production build, so try it with `npm run build` and `npm run preview`.
