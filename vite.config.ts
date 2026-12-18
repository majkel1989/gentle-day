import { execFileSync } from 'node:child_process'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

const APP_NAME = 'Gentle Day'
const PAPER = '#f6f3ee'
// GitHub Pages serves the app at https://majkel1989.github.io/gentle-day/ (D-19).
const BASE_PATH = '/gentle-day/'
const COMMIT_PATTERN = /^[0-9a-f]{40}$/

/** The commit being built: the pushed one in GitHub Actions, otherwise the checked-out one. */
function buildCommit(): string {
  const commit =
    process.env.GITHUB_SHA ??
    execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  if (!COMMIT_PATTERN.test(commit)) {
    throw new Error(`Gentle Day: "${commit}" is not a full commit hash.`)
  }
  return commit
}

/**
 * Writes version.json next to the app with the commit it was built from, so the upgrade
 * test can rebuild exactly what is live (D-25). The app never reads it, and the service
 * worker does not keep it, because globPatterns below leave out .json files.
 */
function versionFile(): Plugin {
  return {
    name: 'gentle-day-version-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ commit: buildCommit() }),
      })
    },
  }
}

// https://vite.dev/config/, https://vite-pwa-org.netlify.app/ and https://vitest.dev/config/
export default defineConfig(({ command }) => ({
  base: BASE_PATH,
  define: {
    // Lets the app notice the first open of a new build and say so calmly (NFR-1.c).
    __APP_BUILD__: JSON.stringify(
      command === 'build' ? new Date().toISOString() : 'dev',
    ),
  },
  plugins: [
    react(),
    versionFile(),
    VitePWA({
      // 'prompt' keeps a new version waiting instead of reloading the page mid-use;
      // src/shell/registerServiceWorker.ts applies it while the app is in the background.
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: [
        'icon.svg',
        'favicon.ico',
        'apple-touch-icon-180x180.png',
      ],
      manifest: {
        name: APP_NAME,
        short_name: APP_NAME,
        description:
          'A calm, private day planner that suggests small things to try.',
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: PAPER,
        theme_color: PAPER,
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Every built file is kept for offline use (NFR-1.b).
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Playwright owns e2e/; Vitest only runs unit and component tests.
    include: ['src/**/*.test.{ts,tsx}'],
    // Stylesheets are empty in tests unless asked for; calmColours.test.ts reads them.
    css: { include: [/src\/styles\//] },
  },
}))
