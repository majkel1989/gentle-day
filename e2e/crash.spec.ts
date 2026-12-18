import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { addDamagedTask, openSeeded } from './seed.ts'

test('NFR-5.d a page that cannot be drawn still offers a backup of everything, a reload and the other places', async ({
  page,
}) => {
  await openSeeded(page)
  await addDamagedTask(page)
  await page.goto('./#/tasks')
  const crash = page.getByRole('region', {
    name: 'This page could not be shown just now',
  })
  await expect(crash).toBeVisible()

  const downloadStarted = page.waitForEvent('download')
  await crash.getByRole('button', { name: 'Export a backup' }).click()
  const download = await downloadStarted
  const file = JSON.parse(await readFile(await download.path(), 'utf8')) as {
    tables: { tasks: { title: string }[]; reflections: unknown[] }
  }
  expect(file.tables.tasks.map(({ title }) => title)).toEqual([
    'Water the plants',
    'Stretch',
    'Damaged',
  ])
  expect(file.tables.reflections).toHaveLength(1)
  await expect(page.getByText('The backup is saved.')).toBeVisible()

  const reloaded = page.waitForEvent('load')
  await crash.getByRole('button', { name: 'Reload' }).click()
  await reloaded
  await expect(crash).toBeVisible()

  await page.getByRole('link', { name: 'Today' }).click()
  await expect(
    page.getByRole('heading', { name: "Today's surprise" }),
  ).toBeVisible()
  await expect(crash).toBeHidden()
})
