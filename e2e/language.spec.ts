import { expect, test } from '@playwright/test'

// The `polish-preview` build, which offers Polish before the app does (playwright.config.ts).
const POLISH_URL = 'http://localhost:4174/gentle-day/'

test.use({ baseURL: POLISH_URL })

test.describe('a Polish browser', () => {
  test.use({ locale: 'pl-PL' })

  test('FR-11.a, FR-11.b opens in Polish, and Settings switches both ways and keeps the choice', async ({
    page,
  }) => {
    await page.goto('./#/settings')
    const heading = (name: string) =>
      page.getByRole('heading', { level: 2, name })
    await expect(heading('Ustawienia')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'pl')

    await page.getByRole('radio', { name: 'English' }).click()
    await expect(heading('Settings')).toBeVisible()
    await page.reload()
    await expect(heading('Settings')).toBeVisible()

    await page.getByRole('radio', { name: 'Polski' }).click()
    await expect(heading('Ustawienia')).toBeVisible()
  })

  test('FR-11.c shows the built-in ideas in Polish', async ({ page }) => {
    await page.goto('./#/ideas')
    await expect(
      page.getByRole('heading', {
        name: 'Przeciągnij się po przebudzeniu jak kot',
      }),
    ).toBeVisible()
    await expect(page.getByText('Stretch like a cat after waking')).toHaveCount(
      0,
    )
  })
})

for (const locale of ['en-GB', 'de-DE']) {
  test.describe(`a ${locale} browser`, () => {
    test.use({ locale })

    test('FR-11.a opens in English', async ({ page }) => {
      await page.goto('./#/settings')
      await expect(
        page.getByRole('heading', { level: 2, name: 'Settings' }),
      ).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    })
  })
}
