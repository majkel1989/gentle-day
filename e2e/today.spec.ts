import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

interface BackupFile {
  tables: {
    openedDays: { day: string }[]
    picks: { day: string; ref: { ideaId?: string }; status: string }[]
    ideaLog: { ideaId: string; kind: string; day: string }[]
    settings: { key: string; value: unknown }[]
  }
}

/** Today's day key as the app computes it: the browser's own calendar day (FR-3.a). */
function todayInBrowser(page: Page): Promise<string> {
  return page.evaluate(() => {
    const now = new Date()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return `${String(now.getFullYear())}-${month}-${day}`
  })
}

async function surpriseTitle(page: Page): Promise<string> {
  const card = page.getByRole('region', { name: "Today's surprise" })
  return (
    (await card.getByRole('heading', { level: 4 }).textContent()) ?? ''
  ).trim()
}

test('Today opens on start, keeps its surprise, takes a pick to done, and the backup holds today as an opened day (FR-4, D-23)', async ({
  page,
}) => {
  await page.goto('./')
  // The first open offers the interview (FR-1.a); one tap lands on Today.
  await page.getByRole('button', { name: 'Skip, go to Today' }).click()
  const ideas = page.getByRole('region', { name: 'A few ideas' })
  await expect(ideas.getByRole('listitem')).toHaveCount(3)
  const surprise = await surpriseTitle(page)
  expect(surprise).not.toBe('')

  // FR-3.a: the same surprise after the app is opened again.
  await page.reload()
  await expect(ideas.getByRole('listitem')).toHaveCount(3)
  expect(await surpriseTitle(page)).toBe(surprise)

  // FR-4.a and FR-4.c: pick the first suggestion and mark it done.
  const first = ideas.getByRole('listitem').first()
  const title = (
    (await first.getByRole('heading', { level: 4 }).textContent()) ?? ''
  ).trim()
  await first.getByRole('button', { name: 'Add to today' }).click()
  const picked = page
    .getByRole('region', { name: 'Picked for today' })
    .getByRole('listitem', { name: title })
  await expect(picked).toBeVisible()
  await picked.getByRole('button', { name: 'Done' }).click()
  await expect(picked.getByText('Done', { exact: true })).toBeVisible()

  // G-1 (D-23): the export holds today among the opened days.
  await page.getByRole('link', { name: 'Settings' }).click()
  const downloadStarted = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export a backup' }).click()
  const download = await downloadStarted
  const file = JSON.parse(
    await readFile(await download.path(), 'utf8'),
  ) as BackupFile

  const today = await todayInBrowser(page)
  expect(file.tables.openedDays).toEqual([{ day: today }])
  expect(file.tables.picks).toEqual([
    expect.objectContaining({ day: today, status: 'done' }),
  ])
  expect(file.tables.ideaLog).toEqual([
    expect.objectContaining({ kind: 'tried', day: today }),
  ])
  expect(file.tables.settings.map((row) => row.key)).toContain('surprisesShown')
})
