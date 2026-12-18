import { expect, test } from '@playwright/test'

test('an own thing added from Today is offered there, picked, and still there after a reload (FR-5.a, FR-4.a)', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Skip, go to Today' }).click()
  await page
    .getByRole('link', { name: 'Add or change your own things' })
    .click()

  await page.getByLabel('What is it?').fill('Post the parcel')
  await page.getByRole('button', { name: 'Add it' }).click()
  await expect(
    page.getByRole('listitem', { name: 'Post the parcel' }),
  ).toBeVisible()

  await page.getByRole('link', { name: 'Back to Today' }).click()
  await page
    .getByRole('region', { name: 'Your own things' })
    .getByRole('button', { name: 'Add to today' })
    .click()
  const picked = page
    .getByRole('region', { name: 'Picked for today' })
    .getByRole('listitem', { name: 'Post the parcel' })
  await expect(picked).toBeVisible()

  await page.reload()
  await expect(picked).toBeVisible()
})
