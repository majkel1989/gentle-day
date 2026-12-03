import { expect, test } from '@playwright/test'

declare global {
  interface Window {
    persistRequests: number
  }
}

test('NFR-5.a asks the browser for persistent storage on start, and Settings shows the outcome', async ({
  page,
}) => {
  // Count the real calls, so the test fails if the app never asks.
  await page.addInitScript(() => {
    window.persistRequests = 0
    const original = navigator.storage.persist.bind(navigator.storage)
    navigator.storage.persist = () => {
      window.persistRequests += 1
      return original()
    }
  })

  await page.goto('./#/settings')

  // Headless Chrome may grant or refuse; either way the note says which.
  await expect(
    page.getByText(/Your data (is kept safe|stays) on this device/),
  ).toBeVisible()
  await expect
    .poll(() => page.evaluate(() => window.persistRequests))
    .toBeGreaterThan(0)
})
