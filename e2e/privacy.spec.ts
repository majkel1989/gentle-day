import { expect, test, type Page } from '@playwright/test'
import { NOW, openSeeded, waitForServiceWorker } from './seed.ts'

function section(page: Page, name: string) {
  return page.getByRole('region', { name })
}

async function goTo(page: Page, place: string): Promise<void> {
  await page
    .getByRole('navigation', { name: 'Places' })
    .getByRole('link', { name: place })
    .click()
  await expect(
    page.getByRole('heading', { level: 2, name: place }),
  ).toBeVisible()
}

test('NFR-2.a, NFR-2.b using every feature makes no network request, and the app loads from its own origin only', async ({
  page,
  context,
}) => {
  const requests: string[] = []
  context.on('request', (request) => {
    requests.push(request.url())
  })
  const web = () => requests.filter((url) => /^(?:https?|wss?):/.test(url))

  await openSeeded(page)
  await waitForServiceWorker(page)
  // NFR-2.b: everything loaded so far came from the app's own address.
  const origin = new URL(page.url()).origin
  expect(web().length).toBeGreaterThan(0)
  expect(web().filter((url) => new URL(url).origin !== origin)).toEqual([])
  requests.length = 0

  await goTo(page, 'Today')
  await page.getByRole('button', { name: 'Close the note' }).first().click()
  const surprise = section(page, "Today's surprise")
  await surprise.getByRole('button', { name: 'Save for later' }).click()
  await surprise.getByRole('button', { name: 'Skip' }).click()
  const picks = section(page, 'Picked for today')
  await picks.getByRole('button', { name: 'Shrink to the first step' }).click()
  await picks.getByRole('button', { name: 'Done', exact: true }).click()
  const ideas = section(page, 'A few ideas')
  // Clicked, then awaited: the box is disabled for a moment while the change is saved.
  await ideas.getByLabel('Low energy today').click()
  await expect(ideas.getByLabel('Low energy today')).toBeChecked()
  await ideas.getByRole('button', { name: 'Show other ideas' }).click()
  await ideas.getByRole('button', { name: 'Add to today' }).first().click()
  await picks.getByText('Other options').click()
  await picks.getByRole('button', { name: 'Carry to tomorrow' }).click()

  // Five minutes: the first step of an own thing, the start, then the end of the time.
  const own = section(page, 'Your own things')
  await own.getByRole('button', { name: 'Start here' }).click()
  await own.getByRole('textbox').fill('Fill the can')
  await own.getByRole('button', { name: 'Keep it' }).click()
  await own.getByRole('button', { name: 'Just five minutes' }).click()
  await page.clock.setFixedTime(new Date(NOW.getTime() + 6 * 60_000))
  await page.getByRole('button', { name: 'Stop here' }).click()

  const reflection = section(page, 'One line about today')
  await reflection.getByRole('textbox').fill('A quiet evening')
  await reflection.getByRole('button', { name: 'Keep these words' }).click()

  await own.getByRole('link', { name: 'Add or change your own things' }).click()
  const add = section(page, 'Add one')
  await add.getByLabel('What is it?').fill('Post the letter')
  await add.getByRole('button', { name: 'Add it' }).click()
  const letter = page.getByRole('listitem', { name: 'Post the letter' })
  await letter.getByRole('button', { name: 'Pause' }).click()
  await letter.getByRole('button', { name: 'Delete' }).click()
  await letter.getByRole('button', { name: 'Delete for good' }).click()
  await expect(letter).toHaveCount(0)

  await goTo(page, 'Ideas')
  await page.getByRole('button', { name: 'Add your own idea' }).click()
  await page.getByLabel('What is it?').fill('Fold a paper boat')
  await page.getByRole('button', { name: 'Add it' }).click()
  const boat = page.getByRole('listitem', { name: 'Fold a paper boat' })
  await boat.getByRole('button', { name: 'Save for later' }).click()
  await boat.getByRole('button', { name: 'Hide' }).click()
  await page.getByLabel('Show').selectOption('hidden')
  await boat.getByRole('button', { name: 'Delete' }).click()
  await boat.getByRole('button', { name: 'Delete for good' }).click()
  await expect(boat).toHaveCount(0)

  await goTo(page, 'Journey')
  await page.getByText('Your journey so far').click()
  const past = page.getByRole('listitem').filter({
    hasText: 'The light on the water.',
  })
  await past.getByRole('button', { name: 'Delete' }).click()
  await past.getByRole('button', { name: 'Delete for good' }).click()
  await expect(page.getByText('The light on the water.')).toHaveCount(0)

  await goTo(page, 'Settings')
  const exported = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export a backup' }).click()
  const backup = await (await exported).path()
  await page.getByLabel('Restore from a backup').setInputFiles(backup)
  const safety = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Restore this backup' }).click()
  await safety
  await expect(
    page.getByText('Everything from the backup is back.'),
  ).toBeVisible()

  await page.getByRole('link', { name: 'Change your answers' }).click()
  await page.getByRole('checkbox').first().check()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Back' }).click()
  await page.getByRole('button', { name: 'Skip this one' }).click()
  await page.getByRole('button', { name: 'Skip, go to Today' }).click()
  await expect(
    page.getByRole('heading', { level: 2, name: 'Today' }),
  ).toBeVisible()

  expect(web()).toEqual([])
})
