import { expect, test, type Page } from '@playwright/test'

const QUESTIONS_HEADING = { level: 2, name: 'A few questions' } as const

/** The areas of the surprise and the three suggestions shown on Today, as their labels. */
async function shownAreas(page: Page): Promise<string[]> {
  const ideas = page.getByRole('region', { name: 'A few ideas' })
  await expect(ideas.getByRole('listitem')).toHaveCount(3)
  const details = await page
    .getByRole('region', { name: "Today's surprise" })
    .or(ideas)
    .locator('.card-detail')
    .allTextContents()
  return details.map((detail) => detail.split(' · ')[0] ?? '')
}

test('FR-1.a the first open offers the interview, and one tap skips it and lands on Today', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page.getByRole('heading', QUESTIONS_HEADING)).toBeVisible()

  await page.getByRole('button', { name: 'Skip, go to Today' }).click()

  await expect(
    page.getByRole('heading', { level: 2, name: 'Today' }),
  ).toBeVisible()
  await expect(
    page.getByRole('region', { name: 'A few ideas' }).getByRole('listitem'),
  ).toHaveCount(3)

  // Offered once: the next open goes straight to Today.
  await page.goto('./')
  await expect(
    page.getByRole('region', { name: 'A few ideas' }).getByRole('listitem'),
  ).toHaveCount(3)
  await expect(page.getByRole('heading', QUESTIONS_HEADING)).toHaveCount(0)
})

test('FR-1.b answers given before closing halfway are kept, and the interview resumes from the next question', async ({
  context,
  page,
}) => {
  await page.goto('./')
  await page.getByRole('checkbox', { name: 'Nature' }).check()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(
    page.getByRole('group', { name: 'How is your energy on a usual day?' }),
  ).toBeVisible()
  await page.close()

  const reopened = await context.newPage()
  await reopened.goto('./')
  await expect(reopened.getByText('Question 2 of 5')).toBeVisible()
  await reopened.getByRole('button', { name: 'Back' }).click()
  await expect(reopened.getByRole('checkbox', { name: 'Nature' })).toBeChecked()
})

test('FR-1.c answers changed from Settings change the next suggestions on Today', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Skip, go to Today' }).click()
  const before = await shownAreas(page)

  await page
    .getByRole('navigation', { name: 'Places' })
    .getByRole('link', { name: 'Settings' })
    .click()
  await page.getByRole('link', { name: 'Change your answers' }).click()
  for (let question = 1; question < 5; question += 1) {
    await expect(
      page.getByText(`Question ${String(question)} of 5`),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Skip this one' }).click()
  }
  const leaveOut = page.getByRole('group', {
    name: 'Anything to leave out for now?',
  })
  for (const area of before) {
    await leaveOut.getByRole('checkbox', { name: area, exact: true }).check()
  }
  await page.getByRole('button', { name: 'Finish' }).click()

  await expect(
    page.getByRole('heading', { level: 2, name: 'Today' }),
  ).toBeVisible()
  const after = await shownAreas(page)
  expect(after).toHaveLength(4)
  expect(after.filter((area) => before.includes(area))).toEqual([])
})
