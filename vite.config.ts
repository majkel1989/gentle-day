import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

const APP_NAME = 'Gentle Day'
const PAPER = '#f6f3ee'

// https://vite.dev/config/, https://vite-pwa-org.netlify.app/ and https://vitest.dev/config/
export default defineConfig(({ command }) => ({
  define: {
    // Lets the app notice the first open of a new build and say so calmly (NFR-1.c).
    __APP_BUILD__: JSON.stringify(
      command === 'build' ? new Date().toISOString() : 'dev',
    ),
  },
  plugins: [
    react(),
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
  },
}))
