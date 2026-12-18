import { render, screen, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.tsx'
import { formatDay } from '../content/formatDay.ts'
import { createBackup } from '../data/backup.ts'
import { db } from '../data/db.ts'
import { logIdea, saveOwnIdea, setIdeaState } from '../data/ideas.ts'
import { recordOpenedDay, saveReflection } from '../data/journey.ts'
import { getSetting, setSetting } from '../data/settings.ts'
import { addPick, addTask, listPicks } from '../data/today.ts'
import { LIBRARY } from '../library/index.ts'
import type { IdeaTexts } from '../library/texts.ts'
import { resetDb } from '../test/resetDb.ts'
import { en } from './catalogs/en.ts'
import { useLanguage } from './context.ts'
import {
  chooseLanguage,
  ENGLISH,
  OFFERED_LANGUAGES,
  type Language,
  type Messages,
} from './languages.ts'
import { LanguageProvider } from './LanguageProvider.tsx'

const DAY = '2026-12-18'
const MARK = '§'

const mark = (text: string): string => `${MARK}${text}`

/** The English catalog with every line marked, so a line that did not switch is easy to find. */
function marked(value: unknown): unknown {
  if (typeof value === 'string') return mark(value)
  if (typeof value === 'function') {
    const build = value as (...args: unknown[]) => string
    return (...args: unknown[]) => mark(build(...args))
  }
  if (Array.isArray(value)) return value.map(marked)
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, entry]) => [
      key,
      marked(entry),
    ]),
  )
}

const TEST_IDEAS: IdeaTexts = Object.fromEntries(
  LIBRARY.map((idea) => [
    idea.id,
    {
      title: mark(idea.title),
      tinyStep: mark(idea.tinyStep),
      ...(idea.door !== undefined && { door: mark(idea.door) }),
    },
  ]),
)

/** A language that exists only here. It borrows the code Polish will have, which is not offered yet. */
const TEST_LANGUAGE: Language = {
  code: 'pl',
  locale: 'pl-PL',
  name: 'Testish',
  messages: marked(en) as Messages,
  ideas: TEST_IDEAS,
}

const OFFERED = [ENGLISH, TEST_LANGUAGE] as const

const OWNER_TEXTS = ['Sort the shelf', 'Half an idea', 'It rained softly']

/** Text on the page, and in labels, that is neither marked nor allowed to stay as it is. */
function unswitched(): string[] {
  const texts: string[] = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) texts.push(walker.currentNode.textContent ?? '')
  for (const element of document.body.querySelectorAll('*')) {
    for (const name of ['aria-label', 'placeholder', 'title', 'alt']) {
      texts.push(element.getAttribute(name) ?? '')
    }
  }
  // Dates come from Intl, and each language is named in its own words.
  const dates = [DAY, '2026-12-10', '2026-12-09'].map((day) =>
    formatDay(day, TEST_LANGUAGE.locale),
  )
  const allowed = new Set([
    ...OWNER_TEXTS,
    ...dates,
    ENGLISH.name,
    TEST_LANGUAGE.name,
    'Switch',
  ])
  return texts
    .flatMap((text) => text.split(' · '))
    .map((text) => text.trim())
    .filter(
      (text) =>
        /\p{L}/u.test(text) && !text.includes(MARK) && !allowed.has(text),
    )
}

/** Stands in for Settings, so the language can change while another place stays open. */
function Switch() {
  const { choose, language } = useLanguage()
  return (
    <button
      type="button"
      onClick={() => {
        void choose(language.code === 'en' ? 'pl' : 'en')
      }}
    >
      Switch
    </button>
  )
}

function renderApp(hash = '') {
  window.location.hash = hash
  return render(
    <LanguageProvider offered={OFFERED}>
      <Switch />
      <App updated />
    </LanguageProvider>,
  )
}

async function switchLanguage(user: UserEvent): Promise<void> {
  await user.click(screen.getByRole('button', { name: 'Switch' }))
}

function deviceLanguages(...languages: string[]): void {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages)
}

/** Something of every kind on every place. */
async function seed(): Promise<void> {
  await setSetting('interviewOffer', 'finished')
  await recordOpenedDay('2026-11-01')
  const task = await addTask({
    title: 'Sort the shelf',
    schedule: { kind: 'routine', weekdays: [0, 1, 2, 3, 4, 5, 6] },
  })
  const [first, second, third] = LIBRARY
  const carried = await addPick({
    day: DAY,
    ref: { kind: 'idea', ideaId: first.id },
  })
  await db.picks.update(carried.id, { carriedCount: 3, shrunk: true })
  await addPick({ day: DAY, ref: { kind: 'idea', ideaId: second.id } })
  await logIdea(second.id, 'tried', '2026-12-09')
  await logIdea(second.id, 'tried', DAY)
  await logIdea('own:gone', 'tried', '2026-12-09')
  await addPick({ day: '2026-12-10', ref: { kind: 'task', taskId: task.id } })
  await saveReflection('2026-12-09', 'noticed', 'It rained softly')
  await setIdeaState(third.id, { saved: true })
  await saveOwnIdea({ title: 'Half an idea' }, 'own:1')
}

beforeEach(async () => {
  await resetDb()
  deviceLanguages('en-GB')
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(`${DAY}T17:00:00`))
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  window.location.hash = ''
  document.documentElement.lang = 'en'
})

describe('choosing the language (FR-11.a)', () => {
  it('FR-11.a follows the stored choice, then the device, then English', () => {
    expect(chooseLanguage('en', 'pl-PL', OFFERED)).toBe(ENGLISH)
    expect(chooseLanguage('pl', 'en-GB', OFFERED)).toBe(TEST_LANGUAGE)
    expect(chooseLanguage(undefined, 'PL', OFFERED)).toBe(TEST_LANGUAGE)
    expect(chooseLanguage(undefined, 'de-DE', OFFERED)).toBe(ENGLISH)
    expect(chooseLanguage(undefined, undefined, OFFERED)).toBe(ENGLISH)
    expect(chooseLanguage('pl', 'pl-PL', [ENGLISH])).toBe(ENGLISH)
  })

  it('FR-11.a, FR-11.b offers English and Polish, and a Polish device opens in Polish with the choice in Settings', async () => {
    expect(OFFERED_LANGUAGES.map((language) => language.code)).toEqual([
      'en',
      'pl',
    ])
    deviceLanguages('pl-PL')
    window.location.hash = '#/settings'
    render(
      <LanguageProvider>
        <App updated={false} />
      </LanguageProvider>,
    )

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Ustawienia' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Język' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'English' })).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('lang', 'pl')
  })

  it('FR-11.a shows nothing until the choice is read, then only that language', async () => {
    await setSetting('language', 'pl')
    const { container } = renderApp('#/settings')

    expect(container).toBeEmptyDOMElement()

    await screen.findByRole('heading', { level: 2, name: mark('Settings') })
    expect(document.documentElement).toHaveAttribute('lang', 'pl')
  })

  it('FR-11.a opens in the device language until one is chosen', async () => {
    deviceLanguages('pl-PL', 'en-GB')
    renderApp('#/settings')

    await screen.findByRole('heading', { level: 2, name: mark('Settings') })
    expect(await getSetting('language')).toBeUndefined()
  })
})

describe('switching the language (FR-11.b)', () => {
  it('FR-11.b Settings offers both, applies one at once and keeps it across a restart', async () => {
    const user = userEvent.setup()
    const { unmount } = renderApp('#/settings')

    await user.click(await screen.findByRole('radio', { name: 'Testish' }))

    await screen.findByRole('heading', { level: 2, name: mark('Settings') })
    expect(document.documentElement).toHaveAttribute('lang', 'pl')
    expect(await getSetting('language')).toBe('pl')
    unmount()

    renderApp('#/settings')
    expect(await screen.findByRole('radio', { name: 'Testish' })).toBeChecked()
  })

  it('FR-11.b every place changes, with nothing left in the old language', async () => {
    await seed()
    await setSetting('language', 'pl')
    const user = userEvent.setup()
    const region = (name: string) =>
      screen.findByRole('region', { name: mark(name) })
    const visit = async (hash: string, ready: () => Promise<unknown>) => {
      const view = renderApp(hash)
      await ready()
      expect(unswitched(), hash).toEqual([])
      view.unmount()
    }

    await visit('', async () => {
      await region('A few ideas')
      await region('One line about today')
      await region('A backup')
      await vi.waitFor(() => {
        expect(screen.getByTestId('greeting')).toHaveTextContent(MARK)
      })
      for (const button of screen.getAllByRole('button', {
        name: mark('Start here'),
      })) {
        await user.click(button)
      }
    })
    await visit('#/ideas', async () => {
      await user.click(
        await screen.findByRole('button', { name: mark('Add your own idea') }),
      )
    })
    await visit('#/journey', () =>
      screen.findByText(mark('Something you tried')),
    )
    await visit('#/settings', () => region('Backup'))
    await visit('#/interview', () => region('Questions'))
    await visit('#/tasks', () =>
      screen.findByRole('listitem', { name: 'Sort the shelf' }),
    )
  })

  it('FR-11.b keeps picks and a running five minutes on Today', async () => {
    await setSetting('interviewOffer', 'finished')
    const user = userEvent.setup()
    renderApp()
    const ideas = await screen.findByRole('region', { name: 'A few ideas' })
    const [first] = await within(ideas).findAllByRole('listitem')
    await user.click(
      within(first).getByRole('button', { name: 'Add to today' }),
    )
    const picks = screen.getByRole('region', { name: 'Picked for today' })
    const pick = await within(picks).findByRole('listitem')
    await user.click(within(pick).getByRole('button', { name: 'Start here' }))
    await user.click(
      within(pick).getByRole('button', { name: 'Just five minutes' }),
    )
    await screen.findByRole('region', { name: 'Five minutes' })
    const before = await listPicks(DAY)
    const running = await getSetting('fiveMinutes')

    await switchLanguage(user)

    const timer = await screen.findByRole('region', {
      name: mark('Five minutes'),
    })
    expect(within(timer).getByRole('timer')).toHaveTextContent('5:00')
    await vi.waitFor(() => {
      expect(unswitched()).toEqual([])
    })
    expect(await listPicks(DAY)).toEqual(before)
    expect(await getSetting('fiveMinutes')).toEqual(running)
  })

  it('FR-11.b words a message already on screen again', async () => {
    await setSetting('interviewOffer', 'finished')
    const user = userEvent.setup()
    renderApp()
    await user.click(
      await screen.findByRole('button', { name: 'Show other ideas' }),
    )
    await screen.findByText('Here are a few other ideas.')

    await switchLanguage(user)

    expect(
      await screen.findByText(mark('Here are a few other ideas.')),
    ).toBeInTheDocument()
  })

  it('FR-11.b keeps an unfinished interview where it was, with its ticks', async () => {
    const user = userEvent.setup()
    renderApp('#/interview')
    await user.click(await screen.findByRole('checkbox', { name: 'Nature' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(await screen.findByRole('radio', { name: 'Low' }))

    await switchLanguage(user)

    expect(
      await screen.findByRole('radio', { name: mark('Low') }),
    ).toBeChecked()
    expect(screen.getByText(mark('Question 2 of 5'))).toBeInTheDocument()
  })

  it('FR-11.b keeps a half-filled form, and its note follows the language', async () => {
    const user = userEvent.setup()
    renderApp('#/tasks')
    const field = await screen.findByRole('textbox', { name: 'What is it?' })
    await user.click(screen.getByRole('button', { name: 'Add it' }))
    await user.type(field, 'Sort the shelf')

    await switchLanguage(user)

    expect(
      await screen.findByRole('textbox', { name: mark('What is it?') }),
    ).toHaveValue('Sort the shelf')
    expect(screen.getByRole('alert')).toHaveTextContent(
      mark('Give it a few words.'),
    )
  })

  it('FR-11.d an idea edited across a switch stores only what the owner changed', async () => {
    const [first] = LIBRARY
    const user = userEvent.setup()
    renderApp('#/ideas')
    const card = await screen.findByRole('listitem', { name: first.title })
    await user.click(within(card).getByRole('button', { name: 'Edit' }))
    const step = screen.getByRole('textbox', { name: 'Smallest first step' })
    await user.clear(step)
    await user.type(step, 'Open the door')

    await switchLanguage(user)
    await user.click(
      await screen.findByRole('button', { name: mark('Save changes') }),
    )

    await screen.findByText(mark('Saved.'))
    expect(await db.ideaEdits.toArray()).toEqual([
      { ideaId: first.id, tinyStep: 'Open the door' },
    ])
    expect(
      screen.getByRole('listitem', { name: mark(first.title) }),
    ).toHaveTextContent('Open the door')
  })

  it('FR-11.b the choice comes back with a restored backup', async () => {
    await setSetting('language', 'pl')
    await setSetting('interviewOffer', 'finished')
    const file = await createBackup(new Date())
    await resetDb()
    const user = userEvent.setup()
    renderApp('#/settings')

    await user.upload(
      await screen.findByLabelText('Restore from a backup'),
      new File([JSON.stringify(file)], 'backup.json', {
        type: 'application/json',
      }),
    )
    await user.click(
      await screen.findByRole('button', { name: 'Restore this backup' }),
    )

    await screen.findByRole('heading', { level: 2, name: mark('Settings') })
    expect(
      screen.getByText(mark('Everything from the backup is back.')),
    ).toBeInTheDocument()
    expect(await getSetting('language')).toBe('pl')
  })
})
