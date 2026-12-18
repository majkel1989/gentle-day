import { expect, type Page } from '@playwright/test'

// Same names as src/data/db.ts and src/shell/updateNotice.ts; the e2e project cannot import app code.
const DB_NAME = 'gentle-day'
const BUILD_KEY = 'gentle-day:build'

/** A fixed evening, so the reflection question shows and every seeded day keeps its distance. */
export const NOW = new Date(2026, 11, 18, 18, 0, 0)
const TODAY = '2026-12-18'

/** Rows that put something on every screen: unfinished, done, drafted, tried and saved things. */
const ROWS: Record<string, unknown[]> = {
  settings: [{ key: 'interviewOffer', value: 'skipped' }],
  picks: [
    {
      id: 1,
      day: TODAY,
      ref: { kind: 'idea', ideaId: 'body-001' },
      status: 'open',
      carriedCount: 3,
      shrunk: false,
    },
    {
      id: 2,
      day: TODAY,
      ref: { kind: 'idea', ideaId: 'mind-001' },
      status: 'done',
      carriedCount: 0,
      shrunk: false,
    },
  ],
  tasks: [
    {
      id: 1,
      title: 'Water the plants',
      schedule: { kind: 'once', day: TODAY },
      paused: false,
    },
    {
      id: 2,
      title: 'Stretch',
      tinyStep: 'Stand up',
      schedule: { kind: 'routine', weekdays: [1, 3] },
      paused: true,
    },
  ],
  ideaStates: [{ ideaId: 'learning-001', saved: true, hidden: false }],
  ideaLog: [
    { id: 1, ideaId: 'body-001', kind: 'tried', day: '2026-11-02' },
    { id: 2, ideaId: 'body-001', kind: 'tried', day: '2026-11-12' },
    { id: 3, ideaId: 'mind-001', kind: 'tried', day: TODAY },
  ],
  ownIdeas: [{ id: 'own:1', draft: true, title: 'Learn to juggle' }],
  reflections: [
    {
      day: '2026-11-12',
      questionId: 'small-joy',
      text: 'The light on the water.',
    },
  ],
  // More than 30 days back with no backup, so the gentle hint shows (FR-10.e).
  openedDays: [{ day: '2026-11-02' }],
}

export async function waitForServiceWorker(page: Page): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready
        return registration.active?.state
      }),
    )
    .toBe('activated')
}

/**
 * Opens the app at the fixed evening with the rows above, ready to visit any screen. The page is
 * reloaded after the rows are written, and marked as coming from an older build, so the calm update
 * note shows too.
 */
export async function openSeeded(
  page: Page,
  noBackupLine = 'No backup has been made yet.',
): Promise<void> {
  await page.clock.setFixedTime(NOW)
  await page.goto('./#/settings')
  // The line is read from the database, so once it shows, the app has created its tables.
  await expect(page.getByText(noBackupLine)).toBeVisible()
  await page.evaluate(
    async ({ name, rows }) => {
      const database = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(name)
        request.onsuccess = () => {
          resolve(request.result)
        }
        request.onerror = () => {
          reject(request.error ?? new Error('could not open the database'))
        }
      })
      const transaction = database.transaction(Object.keys(rows), 'readwrite')
      for (const [table, list] of Object.entries(rows)) {
        const store = transaction.objectStore(table)
        store.clear()
        for (const row of list) store.put(row)
      }
      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => {
          resolve()
        }
        transaction.onerror = () => {
          reject(transaction.error ?? new Error('could not write the rows'))
        }
      })
      database.close()
    },
    { name: DB_NAME, rows: ROWS },
  )
  await page.evaluate((key) => {
    localStorage.setItem(key, 'an-older-build')
  }, BUILD_KEY)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
}

/**
 * Adds an own thing whose day is not a date, so the page that lists them cannot be drawn. A restored file
 * can hold such a row, because only the shape of a backup is checked (D-35).
 */
export async function addDamagedTask(page: Page): Promise<void> {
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
    const transaction = database.transaction('tasks', 'readwrite')
    transaction.objectStore('tasks').put({
      id: 99,
      title: 'Damaged',
      schedule: { kind: 'once', day: 'soon' },
      paused: false,
    })
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => {
        resolve()
      }
      transaction.onerror = () => {
        reject(transaction.error ?? new Error('could not write the row'))
      }
    })
    database.close()
  }, DB_NAME)
}
