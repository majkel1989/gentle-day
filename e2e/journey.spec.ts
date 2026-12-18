import { expect, test } from '@playwright/test'

test('an evening reflection shows in the journey and can be edited and deleted (FR-9.a, FR-9.b, FR-9.c)', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 18, 18, 0))
  await page.goto('./')
  await page.getByRole('button', { name: 'Skip, go to Today' }).click()

  await page.getByRole('button', { name: 'Try it today' }).click()
  await page.getByRole('button', { name: 'Done', exact: true }).click()
  await expect(page.getByText('Done. Nicely tried.')).toBeVisible()

  // One long unbroken word must not push the page sideways.
  const words = `Tea ${'a'.repeat(200)}`
  const reflection = page.getByRole('region', { name: 'One line about today' })
  await reflection.getByRole('textbox').fill(words)
  await reflection.getByRole('button', { name: 'Keep these words' }).click()
  await expect(reflection.getByText(words)).toBeVisible()

  await page.getByRole('link', { name: 'Journey' }).click()
  await page.reload()
  const day = page.getByRole('listitem', { name: 'Friday 18 December' })
  await expect(day.getByRole('listitem')).toHaveCount(1)
  await expect(day.getByText(words)).toBeVisible()
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)

  await day.getByRole('button', { name: 'Edit' }).click()
  await day.getByRole('textbox').fill('A quiet tea')
  await day.getByRole('button', { name: 'Keep these words' }).click()
  await expect(day.getByText('A quiet tea')).toBeVisible()

  await day.getByRole('button', { name: 'Delete' }).click()
  await day.getByRole('button', { name: 'Delete for good' }).click()
  await expect(day.getByText('A quiet tea')).toBeHidden()
})
