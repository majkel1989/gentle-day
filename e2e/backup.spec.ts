import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

// Same names as src/data/db.ts and src/data/backup.ts; the e2e project cannot import app code.
const DB_NAME = 'gentle-day'
const FILE_NAME = /^gentle-day-backup-\d{4}-\d{2}-\d{2}\.json$/

interface BackupFile {
  app: string
  formatVersion: number
  schemaVersion: number
  exportedAt: string
  tables: Record<string, unknown[]>
}

/** Waits until the service worker has stored every app file, so its first-load fetches are over. */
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

/** Writes rows the way the app would, straight into the database the app has already opened. */
async function seedRows(page: Page): Promise<void> {
  await page.evaluate(async (name) => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(name)
      request.onsuccess = () => {
        resolve(request.result)
      }
      request.onerror = () => {
        reject(request.error ?? new Error('could not open the database'))
      }
    })
    const transaction = database.transaction(
      ['openedDays', 'reflections'],
      'readwrite',
    )
    transaction.objectStore('openedDays').put({ day: '2026-12-09' })
    transaction
      .objectStore('reflections')
      .put({ day: '2026-12-09', questionId: 'small-joy', text: 'The walk' })
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => {
        resolve()
      }
      transaction.onerror = () => {
        reject(transaction.error ?? new Error('could not write the rows'))
      }
    })
    database.close()
  }, DB_NAME)
}

test('FR-10.a exports a backup from Settings with the seeded data and no network request (NFR-2.a)', async ({
  page,
  context,
}) => {
  await page.goto('./#/settings')
  // The line is read from the database, so once it shows, the app has created its tables.
  await expect(page.getByText('No backup has been made yet.')).toBeVisible()
  await seedRows(page)
  await waitForServiceWorker(page)

  const requests: string[] = []
  context.on('request', (request) => {
    requests.push(request.url())
  })
  const downloadStarted = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export a backup' }).click()
  const download = await downloadStarted

  expect(download.suggestedFilename()).toMatch(FILE_NAME)
  const file = JSON.parse(
    await readFile(await download.path(), 'utf8'),
  ) as BackupFile
  expect(file.app).toBe('gentle-day')
  expect(file.formatVersion).toBe(1)
  expect(file.schemaVersion).toBe(1)
  expect(Number.isNaN(Date.parse(file.exportedAt))).toBe(false)
  // The app also records today itself (D-23); today.spec.ts checks that row.
  expect(file.tables.openedDays).toContainEqual({ day: '2026-12-09' })
  expect(file.tables.reflections).toEqual([
    { day: '2026-12-09', questionId: 'small-joy', text: 'The walk' },
  ])
  await expect(page.getByText(/^Last backup: /)).toBeVisible()
  expect(requests.filter((url) => /^https?:/.test(url))).toEqual([])
})

test('FR-10.b a backup restores on a new device, after a safety file of what was there, with no network request (NFR-2.a)', async ({
  page,
  browser,
}) => {
  await page.goto('./#/settings')
  await expect(page.getByText('No backup has been made yet.')).toBeVisible()
  await seedRows(page)
  const exported = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export a backup' }).click()
  const backupPath = await (await exported).path()

  // A new browser profile stands in for a new device: same address and screen, empty storage.
  const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch } =
    test.info().project.use
  const device = await browser.newContext({
    viewport,
    userAgent,
    deviceScaleFactor,
    isMobile,
    hasTouch,
  })
  try {
    const fresh = await device.newPage()
    await fresh.goto(new URL('./#/settings', page.url()).href)
    await expect(fresh.getByText('No backup has been made yet.')).toBeVisible()
    await waitForServiceWorker(fresh)
    const requests: string[] = []
    device.on('request', (request) => {
      requests.push(request.url())
    })

    await fresh.getByLabel('Restore from a backup').setInputFiles(backupPath)
    await expect(fresh.getByText(/^This backup is from /)).toBeVisible()
    // The new device already noted today as opened, so that is saved to a safety file first.
    const safety = fresh.waitForEvent('download')
    await fresh.getByRole('button', { name: 'Restore this backup' }).click()
    expect((await safety).suggestedFilename()).toMatch(
      /^gentle-day-before-restore-\d{4}-\d{2}-\d{2}\.json$/,
    )
    await expect(
      fresh.getByText('Everything from the backup is back.'),
    ).toBeVisible()
    await expect(fresh.getByText(/^Last backup: /)).toBeVisible()

    await fresh.getByRole('link', { name: 'Journey' }).click()
    await expect(fresh.getByText('The walk')).toBeVisible()
    expect(requests.filter((url) => /^https?:/.test(url))).toEqual([])
  } finally {
    await device.close()
  }
})

test('FR-10.c a file that is not a backup is refused with a clear message', async ({
  page,
}) => {
  await page.goto('./#/settings')
  await expect(page.getByText('No backup has been made yet.')).toBeVisible()

  await page.getByLabel('Restore from a backup').setInputFiles({
    name: 'notes.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"shopping": ["bread"]}'),
  })

  await expect(
    page.getByText(
      'This file is not a Gentle Day backup. Nothing was changed.',
    ),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Restore this backup' }),
  ).toBeHidden()
})
