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
