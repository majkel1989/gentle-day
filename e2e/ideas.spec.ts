import { expect, test } from '@playwright/test'

test('ideas can be added, hidden and filtered, and stay so after a reload (FR-2.b, FR-2.c, FR-2.d)', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Skip, go to Today' }).click()
  await page.getByRole('link', { name: 'Ideas' }).click()

  await page.getByRole('button', { name: 'Add your own idea' }).click()
  const form = page.getByRole('form', { name: 'Add your own idea' })
  await form.getByLabel('What is it?').fill('Learn to juggle')
  await form.getByLabel('Area').selectOption('skills')
  await form.getByLabel('Rough time in minutes').fill('10')
  await form.getByLabel('Energy').selectOption('medium')
  await form.getByLabel('Smallest first step').fill('Find two socks')
  await form.getByRole('button', { name: 'Add it' }).click()

  const own = page.getByRole('listitem', { name: 'Learn to juggle' })
  await expect(own).toBeVisible()
  await own.getByRole('button', { name: 'Hide' }).click()
  await expect(own).toBeHidden()

  await page.reload()
  const filters = page.getByRole('group', { name: 'Filter' })
  await filters.getByLabel('Show').selectOption('hidden')
  await expect(own).toBeVisible()

  // Nothing may stick out sideways on the phone.
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})
