import { expect, test } from '@playwright/test'

test('the built app loads and shows its name', async ({ page }) => {
  await page.goto('./')

  await expect(page).toHaveTitle('Gentle Day')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Gentle Day' }),
  ).toBeVisible()
})
