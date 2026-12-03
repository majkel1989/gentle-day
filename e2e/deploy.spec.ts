import { execFileSync } from 'node:child_process'
import { expect, test } from '@playwright/test'

// Same path as BASE_PATH in vite.config.ts: GitHub Pages serves the app there (D-19).
const APP_PATH = '/gentle-day/'
const PLACE_NAMES = ['Ideas', 'Journey', 'Settings', 'Today']

interface Manifest {
  id: string
  start_url: string
  scope: string
}

/** The commit the build under test was made from, worked out the same way the build does. */
function builtCommit(): string {
  return (
    process.env.GITHUB_SHA ??
    execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  )
}

test('D-19 the app, its manifest scope and start URL, and its service worker live under /gentle-day/', async ({
  page,
  request,
}) => {
  await page.goto('./')
  const appUrl = new URL(APP_PATH, page.url()).href
  expect(page.url()).toBe(appUrl)

  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  const manifestUrl = new URL(href ?? 'missing', page.url()).href
  const manifest = (await (await request.get(manifestUrl)).json()) as Manifest
  expect(new URL(manifest.start_url, manifestUrl).href).toBe(appUrl)
  expect(new URL(manifest.scope, manifestUrl).href).toBe(appUrl)
  expect(new URL(manifest.id, manifestUrl).href).toBe(appUrl)

  const workerScope = await page.evaluate(
    async () => (await navigator.serviceWorker.ready).scope,
  )
  expect(workerScope).toBe(appUrl)
})

test('D-25 version.json names the built commit, and the app never requests it', async ({
  page,
  context,
  request,
}) => {
  const response = await request.get('version.json')
  expect(response.ok()).toBe(true)
  expect(await response.json()).toEqual({ commit: builtCommit() })

  const requested: string[] = []
  context.on('request', (appRequest) => {
    requested.push(appRequest.url())
  })
  await page.goto('./')
  await expect
    .poll(() =>
      page.evaluate(
        async () => (await navigator.serviceWorker.ready).active?.state,
      ),
    )
    .toBe('activated')
  const places = page.getByRole('navigation', { name: 'Places' })
  for (const name of PLACE_NAMES) {
    await places.getByRole('link', { name }).click()
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible()
  }
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  expect(requested.filter((url) => url.includes('version.json'))).toEqual([])
  // Nor is it kept for offline use, which would make the service worker fetch it.
  const worker = await request.get('sw.js')
  expect(await worker.text()).not.toContain('version.json')
})
