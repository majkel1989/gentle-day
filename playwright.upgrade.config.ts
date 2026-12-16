import { defineConfig, devices } from '@playwright/test'

// The upgrade test from the live build (NFR-5.c, D-25). Run it with `npm run e2e:upgrade`, which
// passes the options on to the global setup. The global setup builds both versions, and each test
// serves them itself, one after the other on one origin, so there is no webServer here.
export default defineConfig({
  testDir: './e2e/upgrade',
  globalSetup: './e2e/upgrade/prepareBuilds.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // No retries: an upgrade that loses data only now and then must still stop the deploy.
  retries: 0,
  timeout: 60_000,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'] } },
    { name: 'android-phone', use: { ...devices['Pixel 7'] } },
  ],
})
