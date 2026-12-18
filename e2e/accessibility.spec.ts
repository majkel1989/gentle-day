import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openSeeded } from './seed.ts'

interface Screen {
  name: string
  /** Brings the screen up with its panels and forms open, so their controls are checked too. */
  open: (page: Page) => Promise<void>
}

async function visit(page: Page, place: string, title: string): Promise<void> {
  await page.evaluate((hash) => {
    window.location.hash = hash
  }, `#/${place}`)
  await expect(
    page.getByRole('heading', { level: 2, name: title }),
  ).toBeVisible()
}

/** A restore file with the schema's tables and no rows, to bring up the confirm step. */
const EMPTY_BACKUP = JSON.stringify({
  app: 'gentle-day',
  formatVersion: 1,
  schemaVersion: 1,
  exportedAt: '2026-12-01T10:00:00.000Z',
  tables: Object.fromEntries(
    [
      'settings',
      'interviewAnswers',
      'picks',
      'tasks',
      'ideaStates',
      'ideaLog',
      'ideaEdits',
      'ownIdeas',
      'reflections',
      'openedDays',
    ].map((table) => [table, []]),
  ),
})

const SCREENS: readonly Screen[] = [
  {
    name: 'Today',
    open: async (page) => {
      await visit(page, 'today', 'Today')
      await expect(
        page.getByRole('heading', { name: 'A backup' }),
      ).toBeVisible()
      await expect(
        page.getByRole('heading', { name: 'One line about today' }),
      ).toBeVisible()
      await page.getByText('Other options').first().click()
      await page.getByRole('button', { name: "I'm stuck" }).first().click()
      await page
        .getByRole('listitem', { name: 'Water the plants' })
        .getByRole('button', { name: "I'm stuck" })
        .click()
    },
  },
  {
    name: 'Today with five minutes under way',
    open: async (page) => {
      await visit(page, 'today', 'Today')
      await page.getByRole('button', { name: "I'm stuck" }).first().click()
      await page.getByRole('button', { name: 'Just five minutes' }).click()
      await expect(page.getByRole('timer')).toBeVisible()
    },
  },
  {
    name: 'Ideas',
    open: async (page) => {
      await visit(page, 'ideas', 'Ideas')
      await expect(page.getByText('Learn to juggle')).toBeVisible()
      await page.getByRole('button', { name: 'Add your own idea' }).click()
      await page.getByRole('button', { name: 'Add it' }).click()
      await expect(page.getByRole('alert')).toBeVisible()
    },
  },
  {
    name: 'Journey',
    open: async (page) => {
      await visit(page, 'journey', 'Journey')
      await expect(page.getByText('The light on the water.')).toBeVisible()
      await page.getByText('Your journey so far').click()
    },
  },
  {
    name: 'Settings',
    open: async (page) => {
      await visit(page, 'settings', 'Settings')
      await expect(page.getByRole('heading', { name: 'Storage' })).toBeVisible()
      await page.getByLabel('Restore from a backup').setInputFiles({
        name: 'backup.json',
        mimeType: 'application/json',
        buffer: Buffer.from(EMPTY_BACKUP),
      })
      await expect(
        page.getByRole('button', { name: 'Restore this backup' }),
      ).toBeVisible()
    },
  },
  {
    name: 'A few questions',
    open: async (page) => {
      await visit(page, 'interview', 'A few questions')
      await expect(page.getByText('Question 1 of 5')).toBeVisible()
    },
  },
  {
    name: 'Your own things',
    open: async (page) => {
      await visit(page, 'tasks', 'Your own things')
      await page
        .getByRole('listitem', { name: 'Stretch' })
        .getByRole('button', { name: 'Edit' })
        .click()
    },
  },
]

/** Lets the screen finish fading in, so colours are read at full strength. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished),
    ),
  )
}

for (const scheme of ['light', 'dark'] as const) {
  for (const screen of SCREENS) {
    test(`NFR-3.a ${screen.name} has no serious or critical issue in ${scheme} appearance`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await openSeeded(page)
      await screen.open(page)
      await settle(page)

      const results = await new AxeBuilder({ page })
        .options({ rules: { 'target-size': { enabled: true } } })
        .analyze()
      const serious = results.violations
        .filter(({ impact }) => impact === 'serious' || impact === 'critical')
        .map(({ id, nodes }) => ({
          id,
          at: nodes.map((node) => `${node.html} ${node.failureSummary ?? ''}`),
        }))

      expect(serious).toEqual([])
      expect(results.passes.map(({ id }) => id)).toContain('color-contrast')
    })
  }
}

test('NFR-3.b every control on every screen is reachable by keyboard', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop-chrome',
    'The keyboard is the computer (NFR-3.b).',
  )
  // Seven screens in turn take longer than one.
  test.slow()
  await openSeeded(page)

  for (const screen of SCREENS) {
    // A fresh page, so panels opened for one screen do not stay open for the next.
    await page.reload()
    await screen.open(page)
    await settle(page)
    // Numbers each control a pointer could use. A radio group is one stop: arrows move inside it.
    const expected = await page.evaluate(() => {
      const groups = new Set<string>()
      let count = 0
      for (const element of document.querySelectorAll<HTMLElement>(
        'a[href], button, input, select, textarea, summary',
      )) {
        delete element.dataset.stop
        if (!element.checkVisibility() || element.matches(':disabled')) continue
        if (element instanceof HTMLInputElement && element.type === 'radio') {
          // Tab enters a group at its checked radio, or at the first when none is.
          const checked = document.querySelector(
            `input[name="${element.name}"]:checked`,
          )
          if (groups.has(element.name) || (checked && checked !== element)) {
            continue
          }
          groups.add(element.name)
        }
        element.dataset.stop = String(count)
        count += 1
      }
      // Start from the top of the page.
      document.body.tabIndex = -1
      document.body.focus()
      document.body.removeAttribute('tabindex')
      return count
    })
    expect(expected, screen.name).toBeGreaterThan(4)

    const reached = new Set<string>()
    const unringed: string[] = []
    // A date field takes several presses, so there is room to spare.
    for (let press = 0; press < expected * 2 + 10; press += 1) {
      await page.keyboard.press('Tab')
      const focus = await page.evaluate(() => {
        const element = document.activeElement
        if (!(element instanceof HTMLElement)) return undefined
        return {
          stop: element.dataset.stop,
          // On a date field's calendar button the browser draws its own box, not ours.
          ringed:
            getComputedStyle(element).outlineStyle !== 'none' ||
            element.matches('input[type="date"]:focus-within'),
          html: element.outerHTML.slice(0, 120),
        }
      })
      if (focus?.stop === undefined) continue
      reached.add(focus.stop)
      if (!focus.ringed) unringed.push(focus.html)
      if (reached.size === expected) break
    }

    const missed = await page.evaluate(
      (seen) =>
        [...document.querySelectorAll<HTMLElement>('[data-stop]')]
          .filter((element) => !seen.includes(element.dataset.stop ?? ''))
          .map((element) => element.outerHTML.slice(0, 120)),
      [...reached],
    )
    expect(missed, `${screen.name}: not reached`).toEqual([])
    expect(unringed, `${screen.name}: no focus ring`).toEqual([])
  }
})

test('NFR-3.b text follows the chosen font size on every screen, with no sideways scrolling', async ({
  page,
}) => {
  test.slow()
  await openSeeded(page)
  const devtools = await page.context().newCDPSession(page)
  const setFontSize = (standard: number) =>
    devtools.send('Page.setFontSizes', { fontSizes: { standard } })

  const textSizes = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('body *')]
        .filter(
          (element) =>
            element.checkVisibility() &&
            [...element.childNodes].some(
              (node) =>
                node.nodeType === Node.TEXT_NODE &&
                node.textContent?.trim() !== '',
            ),
        )
        .map((element) => ({
          what: element.outerHTML.slice(0, 80),
          size: parseFloat(getComputedStyle(element).fontSize),
        })),
    )

  for (const screen of SCREENS) {
    await setFontSize(16)
    await page.reload()
    await screen.open(page)
    const usual = await textSizes()

    await setFontSize(24)
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).fontSize))
      .toBe('24px')
    const larger = await textSizes()

    expect(larger.length, screen.name).toBe(usual.length)
    const fixed = larger.filter(
      (text, at) => Math.abs(text.size / (usual[at]?.size ?? 1) - 1.5) > 0.01,
    )
    expect(fixed, `${screen.name}: text that did not grow`).toEqual([])
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    )
    expect(overflow, `${screen.name}: sideways scroll`).toBeLessThanOrEqual(0)
  }
})
