import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
// GitHub Pages serves the app under /gentle-day/ (D-19), so the tests use the same path.
const BASE_URL = `http://localhost:${String(PORT)}/gentle-day/`
// A second build that offers Polish before the app does, for the accessibility checks (D-36).
const POLISH_PORT = 4174
const POLISH_URL = `http://localhost:${String(POLISH_PORT)}/gentle-day/`

// End-to-end tests run against the production build (`vite preview`), the same files
// GitHub Pages will serve, so offline and service-worker behaviour can be tested later.
export default defineConfig({
  testDir: './e2e',
  // The upgrade test builds two versions itself: `npm run e2e:upgrade` (D-25).
  testIgnore: ['upgrade/**'],
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'] } },
    // The owner's main device is Chrome on an Android phone.
    { name: 'android-phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: `npm run build && npm run preview -- --port ${String(PORT)} --strictPort`,
      url: BASE_URL,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npx vite build --mode polish-preview --outDir dist-polish && npm run preview -- --outDir dist-polish --port ${String(POLISH_PORT)} --strictPort`,
      url: POLISH_URL,
      reuseExistingServer: !process.env.CI,
    },
  ],
})
