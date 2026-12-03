import { expect, test, type Page } from '@playwright/test'

const PLACE_NAMES = ['Today', 'Ideas', 'Journey', 'Settings']
// Same key as src/shell/updateNotice.ts; the e2e project cannot import app code.
const BUILD_KEY = 'gentle-day:build'
const UPDATE_NOTE =
  'Gentle Day was updated. Everything you saved is still here.'

interface ManifestIcon {
  src: string
  sizes: string
  type: string
  purpose?: string
}

interface Manifest {
  name: string
  short_name: string
  start_url: string
  display: string
  icons: ManifestIcon[]
}

/** Waits until the service worker has stored every app file and is in charge. */
async function waitForServiceWorker(page: Page): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready
        return registration.active?.state
      }),
    )
    .toBe('activated')
}

/** Every CSS property that an animation or a running transition changes on the page. */
async function animatedProperties(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const keyframes = new Map<string, CSSKeyframesRule>()
    for (const sheet of document.styleSheets) {
      for (const rule of sheet.cssRules) {
        if (rule instanceof CSSKeyframesRule) keyframes.set(rule.name, rule)
      }
    }
    const properties = new Set<string>()
    for (const element of document.querySelectorAll('*')) {
      const style = getComputedStyle(element)
      for (const name of style.animationName.split(',').map((n) => n.trim())) {
        if (name === 'none') continue
        const rule = keyframes.get(name)
        if (!rule) {
          properties.add(`unknown animation ${name}`)
          continue
        }
        for (const frame of rule.cssRules) {
          if (frame instanceof CSSKeyframeRule) {
            for (const property of frame.style) properties.add(property)
          }
        }
      }
      const durations = style.transitionDuration.split(',').map(parseFloat)
      style.transitionProperty.split(',').forEach((property, index) => {
        const duration = durations[index % durations.length] ?? 0
        if (duration > 0) properties.add(property.trim())
      })
    }
    return [...properties].sort()
  })
}

/** The calm update note; Today has status lines of its own, so it is found by its words. */
function updateNote(page: Page) {
  return page.getByRole('status').filter({ hasText: UPDATE_NOTE })
}

async function openWithUpdateNote(page: Page): Promise<void> {
  await page.goto('./')
  await page.evaluate((key) => {
    localStorage.setItem(key, 'an-older-build')
  }, BUILD_KEY)
  await page.reload()
  await expect(updateNote(page)).toBeVisible()
}

test('NFR-1.a the build has a valid manifest and Chrome finds it installable', async ({
  page,
  request,
}) => {
  await page.goto('./')

  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  const manifestUrl = new URL(href ?? 'missing', page.url()).href
  const response = await request.get(manifestUrl)
  expect(response.ok()).toBe(true)
  const manifest = (await response.json()) as Manifest

  expect(manifest.name).toBe('Gentle Day')
  expect(manifest.short_name).toBe('Gentle Day')
  expect(manifest.display).toBe('standalone')
  expect(manifest.start_url).toBeTruthy()
  const pngSizes = manifest.icons
    .filter((icon) => icon.type === 'image/png')
    .map((icon) => icon.sizes)
  expect(pngSizes).toEqual(expect.arrayContaining(['192x192', '512x512']))
  expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true)
  for (const icon of manifest.icons) {
    const iconResponse = await request.get(new URL(icon.src, manifestUrl).href)
    expect(iconResponse.ok(), icon.src).toBe(true)
    expect(iconResponse.headers()['content-type']).toBe(icon.type)
  }

  await waitForServiceWorker(page)
  const devtools = await page.context().newCDPSession(page)
  const { installabilityErrors } = await devtools.send(
    'Page.getInstallabilityErrors',
  )
  expect(installabilityErrors).toEqual([])
})

test('NFR-1.b the shell and its four places work offline after the first load', async ({
  page,
  context,
}) => {
  await page.goto('./')
  await waitForServiceWorker(page)

  await context.setOffline(true)
  await page.reload()

  // Proof that the network is really gone: a file that was never cached fails to load.
  const uncached = await page.evaluate(() =>
    fetch(`not-cached-${String(Date.now())}.txt`).then(
      () => 'loaded',
      () => 'failed',
    ),
  )
  expect(uncached).toBe('failed')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Gentle Day' }),
  ).toBeVisible()
  const places = page.getByRole('navigation', { name: 'Places' })
  for (const name of [...PLACE_NAMES.slice(1), PLACE_NAMES[0] ?? 'Today']) {
    await places.getByRole('link', { name }).click()
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible()
  }

  await page.goto('./#/journey')
  await expect(
    page.getByRole('heading', { level: 2, name: 'Journey' }),
  ).toBeVisible()
})

test('NFR-1.c the first open shows no note, and a newer build shows a calm one', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(updateNote(page)).toHaveCount(0)

  await openWithUpdateNote(page)
  await page.getByRole('button', { name: 'Close the note' }).click()
  await expect(updateNote(page)).toHaveCount(0)

  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(updateNote(page)).toHaveCount(0)
})

test('NFR-3.c with reduced motion the shell only fades', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openWithUpdateNote(page)
  await page.getByRole('link', { name: 'Ideas' }).hover()
  await page.getByRole('link', { name: 'Ideas' }).click()
  await expect(
    page.getByRole('heading', { level: 2, name: 'Ideas' }),
  ).toBeVisible()

  expect(await animatedProperties(page)).toEqual(['opacity'])
})

test('NFR-3.c control: without reduced motion the same check sees movement', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openWithUpdateNote(page)

  expect(await animatedProperties(page)).toContain('transform')
})
