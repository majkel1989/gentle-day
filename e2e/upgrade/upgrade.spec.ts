import { readFile } from 'node:fs/promises'
import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { SAMPLE_ROWS, type SampleTables } from '../../src/test/sampleRows.ts'
import { buildDirs } from './builds.ts'
import { startTwoBuildServer, type TwoBuildServer } from './twoBuildServer.ts'

// Same names as the app (src/data/db.ts, src/shell/updateNotice.ts); e2e code cannot import it.
const DB_NAME = 'gentle-day'
const UPDATE_NOTE =
  'Gentle Day was updated. Everything you saved is still here.'
// Dexie stores version n as IndexedDB version n * 10.
const DEXIE_VERSION_FACTOR = 10

type Row = Record<string, unknown>

/** Every row of every table, as IndexedDB holds them in the browser. */
interface Snapshot {
  schemaVersion: number
  keyPaths: Record<string, string>
  tables: Record<string, Row[]>
}

interface BackupFile {
  schemaVersion: number
  tables: Record<string, Row[] | undefined>
}

/** Runs `body` with a server on its own port, so each test has its own origin and data. */
async function withServer(
  body: (server: TwoBuildServer) => Promise<void>,
): Promise<void> {
  const { previous } = buildDirs()
  const server = await startTwoBuildServer(previous)
  try {
    await body(server)
  } finally {
    await server.close()
  }
}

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

function readDatabase(page: Page): Promise<Snapshot> {
  return page.evaluate(
    async ({ name, factor }) => {
      const database = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(name)
        request.onsuccess = () => {
          resolve(request.result)
        }
        request.onerror = () => {
          reject(request.error ?? new Error('could not open the database'))
        }
      })
      const names = [...database.objectStoreNames]
      const transaction = database.transaction(names, 'readonly')
      const keyPaths: Record<string, string> = {}
      const tables: Record<string, Record<string, unknown>[]> = {}
      await Promise.all(
        names.map(
          (storeName) =>
            new Promise<void>((resolve, reject) => {
              const store = transaction.objectStore(storeName)
              keyPaths[storeName] = String(store.keyPath)
              const request = store.getAll()
              request.onsuccess = () => {
                tables[storeName] = request.result as Record<string, unknown>[]
                resolve()
              }
              request.onerror = () => {
                reject(request.error ?? new Error('could not read'))
              }
            }),
        ),
      )
      const schemaVersion = database.version / factor
      database.close()
      return { schemaVersion, keyPaths, tables }
    },
    { name: DB_NAME, factor: DEXIE_VERSION_FACTOR },
  )
}

/** Writes sample rows straight into the database the previous build has opened. */
async function writeRows(page: Page, tables: SampleTables): Promise<void> {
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
      for (const [storeName, storeRows] of Object.entries(rows)) {
        for (const row of storeRows) transaction.objectStore(storeName).put(row)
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
    { name: DB_NAME, rows: tables },
  )
}

/**
 * From T-6 on, a build with nothing saved offers the interview before Today (FR-1.a); one tap skips
 * it. A build without the interview shows Today at that address, so there is nothing to skip.
 */
async function goToToday(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.location.hash = '#/interview'
  })
  const skip = page.getByRole('button', { name: 'Skip, go to Today' })
  const idea = page
    .getByRole('region', { name: 'A few ideas' })
    .getByRole('listitem')
    .first()
  await expect(skip.or(idea)).toBeVisible()
  if (await skip.isVisible()) await skip.click()
}

/**
 * Saves data with the previous build the way the owner would: a pick taken to done on Today, the
 * sample rows for every other table, and Journey as the place being viewed. Returns every row.
 */
async function saveDataWithPreviousBuild(page: Page): Promise<Snapshot> {
  await goToToday(page)
  const ideas = page.getByRole('region', { name: 'A few ideas' })
  await expect(ideas.getByRole('listitem')).toHaveCount(3)

  const { schemaVersion } = await readDatabase(page)
  const sample = SAMPLE_ROWS[schemaVersion]
  if (!sample) {
    throw new Error(
      `The live build uses schema version ${String(schemaVersion)}, and src/test/sampleRows.ts has no sample rows for it (D-16).`,
    )
  }
  await writeRows(page, sample)

  // Through the Today page: a pick, its done state and the tried entry.
  const first = ideas.getByRole('listitem').first()
  const title = (
    (await first.getByRole('heading', { level: 4 }).textContent()) ?? ''
  ).trim()
  await first.getByRole('button', { name: 'Add to today' }).click()
  const picked = page
    .getByRole('region', { name: 'Picked for today' })
    .getByRole('listitem', { name: title })
  await picked.getByRole('button', { name: 'Done' }).click()
  await expect(picked.getByText('Done', { exact: true })).toBeVisible()

  await page
    .getByRole('navigation', { name: 'Places' })
    .getByRole('link', { name: 'Journey' })
    .click()
  await expect(
    page.getByRole('heading', { level: 2, name: 'Journey' }),
  ).toBeVisible()

  const snapshot = await readDatabase(page)
  for (const [table, rows] of Object.entries(snapshot.tables)) {
    expect(rows.length, `rows saved in ${table}`).toBeGreaterThan(0)
  }
  return snapshot
}

/** The phone's path (D-14): the new version waits, the app goes to the background, it reloads. */
async function updateInTheBackground(
  page: Page,
  server: TwoBuildServer,
): Promise<void> {
  server.serve(buildDirs().current)
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration()
    await registration?.update()
  })
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const registration = await navigator.serviceWorker.getRegistration()
        return Boolean(registration?.waiting)
      }),
    )
    .toBe(true)

  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'hidden',
    })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(
    page.getByRole('status').filter({ hasText: UPDATE_NOTE }),
  ).toBeVisible()
}

async function exportBackup(page: Page): Promise<BackupFile> {
  await page
    .getByRole('navigation', { name: 'Places' })
    .getByRole('link', { name: 'Settings' })
    .click()
  const downloadStarted = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export a backup' }).click()
  const download = await downloadStarted
  return JSON.parse(await readFile(await download.path(), 'utf8')) as BackupFile
}

/**
 * NFR-5.c: every row saved by the previous build is in the new build's export, matched by primary
 * key, with the same count per table. With an unchanged schema each row is unchanged. When a new
 * schema version reshapes rows, a sample row must look like that version's sample row, which the
 * migration tests in src/data/migrations.test.ts hold to the same shape (D-16).
 */
function expectEveryRowKept(before: Snapshot, file: BackupFile): void {
  const reshaped = file.schemaVersion !== before.schemaVersion
  const newSample = SAMPLE_ROWS[file.schemaVersion]
  if (reshaped && !newSample) {
    throw new Error(
      `The new build uses schema version ${String(file.schemaVersion)}, and src/test/sampleRows.ts has no sample rows for it (D-16).`,
    )
  }
  for (const [table, rows] of Object.entries(before.tables)) {
    const keyPath = before.keyPaths[table] ?? ''
    const exported = file.tables[table]
    expect(exported, `table ${table} in the export`).toBeDefined()
    expect(exported ?? [], `rows in ${table}`).toHaveLength(rows.length)
    for (const row of rows) {
      const key = row[keyPath]
      const match = (exported ?? []).find((other) => other[keyPath] === key)
      const label = `${table} row ${JSON.stringify(key)}`
      expect(match, label).toBeDefined()
      if (!reshaped) {
        expect(match, label).toEqual(row)
        continue
      }
      const expected = newSample?.[table]?.find(
        (other) => other[keyPath] === key,
      )
      if (expected) expect(match, label).toEqual(expected)
    }
  }
}

/** A first load is not yet controlled by the service worker; the phone's later opens are. */
async function openControlledPreviousBuild(
  context: BrowserContext,
  server: TwoBuildServer,
): Promise<Page> {
  const page = await context.newPage()
  await page.goto(server.url)
  await waitForServiceWorker(page)
  await page.reload()
  await expect
    .poll(() =>
      page.evaluate(() => navigator.serviceWorker.controller !== null),
    )
    .toBe(true)
  return page
}

test('NFR-5.c updating from the live build keeps every stored row, shows the note and keeps the place', async ({
  context,
}) => {
  await withServer(async (server) => {
    const page = await openControlledPreviousBuild(context, server)
    const before = await saveDataWithPreviousBuild(page)

    await updateInTheBackground(page, server)
    await expect(
      page.getByRole('heading', { level: 2, name: 'Journey' }),
    ).toBeVisible()

    expectEveryRowKept(before, await exportBackup(page))
  })
})

test('NFR-5.c the upgrade finishes with the previous build still open in another tab', async ({
  context,
}) => {
  await withServer(async (server) => {
    // The first tab is the very first load, so the service worker does not control it: it stays
    // on the previous build with its database connection open while the other tab updates.
    const oldTab = await context.newPage()
    await oldTab.goto(server.url)
    await waitForServiceWorker(oldTab)
    await goToToday(oldTab)
    await expect(
      oldTab.getByRole('region', { name: 'A few ideas' }).getByRole('listitem'),
    ).toHaveCount(3)
    await oldTab.evaluate(() => {
      Object.assign(window, { gentleDayTestOldTab: true })
    })

    const page = await context.newPage()
    await page.goto(server.url)
    await expect
      .poll(() =>
        page.evaluate(() => navigator.serviceWorker.controller !== null),
      )
      .toBe(true)
    const before = await saveDataWithPreviousBuild(page)

    await updateInTheBackground(page, server)
    expectEveryRowKept(before, await exportBackup(page))

    // The old tab was never reloaded: it still runs the previous build.
    expect(await oldTab.evaluate(() => 'gentleDayTestOldTab' in window)).toBe(
      true,
    )
  })
})
