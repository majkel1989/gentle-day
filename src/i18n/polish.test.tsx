import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.tsx'
import { formatDate, formatDay } from '../content/formatDay.ts'
import { logIdea, saveOwnIdea, setIdeaState } from '../data/ideas.ts'
import { recordOpenedDay, saveReflection } from '../data/journey.ts'
import { setSetting } from '../data/settings.ts'
import { addPick, addTask } from '../data/today.ts'
import { LIBRARY } from '../library/index.ts'
import { resetDb } from '../test/resetDb.ts'
import { en } from './catalogs/en.ts'
import { pl } from './catalogs/pl.ts'
import { ENGLISH, POLISH, type Language } from './languages.ts'
import { LanguageProvider } from './LanguageProvider.tsx'

const DAY = '2026-12-18'

/** Polish as it will be offered, with stand-in idea words until the Polish ones exist (T-23). */
const POLISH_WITH_IDEAS: Language = {
  ...POLISH,
  ideas: Object.fromEntries(
    LIBRARY.map((idea) => [
      idea.id,
      {
        title: `Pomysł ${idea.id}`,
        tinyStep: `Krok ${idea.id}`,
        ...(idea.door !== undefined && { door: `Dalej ${idea.id}` }),
      },
    ]),
  ),
}

const OFFERED = [ENGLISH, POLISH_WITH_IDEAS] as const

/** Every line of a catalog that takes no values. */
function lines(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value === 'function') return []
  return Object.values(value as Record<string, unknown>).flatMap(lines)
}

// Words both languages may share: the app's name.
const ENGLISH_ONLY = new Set(
  lines(en).filter((line) => !lines(pl).includes(line)),
)
const ENGLISH_WORDS =
  /\b(the|and|you|your|of|is|with|for|today|later|minutes|first|step)\b/i

/** Text on the page, and in labels, that is still English. */
function english(): string[] {
  const texts: string[] = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) texts.push(walker.currentNode.textContent ?? '')
  for (const element of document.body.querySelectorAll('*')) {
    for (const name of ['aria-label', 'placeholder', 'title', 'alt']) {
      texts.push(element.getAttribute(name) ?? '')
    }
  }
  const owners = ['Sort the shelf', 'Half an idea', 'It rained softly']
  return texts
    .map((text) => text.trim())
    .filter((text) => !owners.includes(text) && text !== ENGLISH.name)
    .filter((text) => ENGLISH_ONLY.has(text) || ENGLISH_WORDS.test(text))
}

async function seed(): Promise<void> {
  await setSetting('interviewOffer', 'finished')
  await recordOpenedDay('2026-11-01')
  const task = await addTask({
    title: 'Sort the shelf',
    schedule: { kind: 'routine', weekdays: [1, 3] },
  })
  const [first, second, third] = LIBRARY
  await addPick({ day: DAY, ref: { kind: 'idea', ideaId: first.id } })
  await logIdea(second.id, 'tried', '2026-12-09')
  await logIdea(second.id, 'tried', DAY)
  await logIdea('own:gone', 'tried', '2026-12-09')
  await addPick({ day: '2026-12-10', ref: { kind: 'task', taskId: task.id } })
  await saveReflection('2026-12-09', 'noticed', 'It rained softly')
  await setIdeaState(third.id, { saved: true })
  await saveOwnIdea({ title: 'Half an idea' }, 'own:1')
}

function renderApp(hash: string) {
  window.location.hash = hash
  return render(
    <LanguageProvider offered={OFFERED}>
      <App updated />
    </LanguageProvider>,
  )
}

beforeEach(async () => {
  await resetDb()
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['pl-PL'])
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(`${DAY}T17:00:00`))
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  window.location.hash = ''
  document.documentElement.lang = 'en'
})

describe('the app in Polish (FR-11.c)', () => {
  it('FR-11.c writes dates the Polish way, starting with a capital', () => {
    expect(formatDate(`${DAY}T12:00:00`, POLISH.locale)).toBe('18 grudnia 2026')
    expect(formatDay(DAY, POLISH.locale)).toBe('Piątek, 18 grudnia')
    expect(formatDay(DAY, ENGLISH.locale)).toMatch(/^Friday,? 18 December$/)
  })

  it('FR-11.c follows Polish plural forms', () => {
    expect([1, 2, 5, 22].map((stars) => pl.sky.count(stars, 1))).toEqual([
      '1 gwiazda w 1 gwiazdozbiorze',
      '2 gwiazdy w 1 gwiazdozbiorze',
      '5 gwiazd w 1 gwiazdozbiorze',
      '22 gwiazdy w 1 gwiazdozbiorze',
    ])
    expect(pl.sky.count(12, 2)).toBe('12 gwiazd w 2 gwiazdozbiorach')
    expect(pl.common.aboutMinutes(1)).toBe('około 1 minuty')
    expect(pl.common.aboutMinutes(5)).toBe('około 5 minut')
    expect(pl.ideas.upToMinutes(30)).toBe('Do 30 minut')
  })

  it('FR-11.c every place is in Polish and the page says so', async () => {
    await seed()
    const user = userEvent.setup()
    const region = (name: string) => screen.findByRole('region', { name })
    const visit = async (hash: string, ready: () => Promise<unknown>) => {
      const view = renderApp(hash)
      await ready()
      expect(english(), hash).toEqual([])
      expect(document.documentElement).toHaveAttribute('lang', 'pl')
      view.unmount()
    }

    await visit('', async () => {
      await region('Kilka pomysłów')
      await region('Jedno zdanie o dzisiejszym dniu')
      await region('Kopia zapasowa')
      await vi.waitFor(() => {
        expect(screen.getByTestId('greeting')).not.toBeEmptyDOMElement()
      })
      expect(screen.getByText('Piątek, 18 grudnia')).toBeInTheDocument()
      for (const button of screen.getAllByRole('button', {
        name: 'Trudno mi zacząć',
      })) {
        await user.click(button)
      }
    })
    await visit('#/ideas', async () => {
      await user.click(
        await screen.findByRole('button', { name: 'Dodaj własny pomysł' }),
      )
    })
    await visit('#/journey', async () => {
      await screen.findByText('Coś wypróbowanego')
      expect(screen.getByText(/^3 gwiazdy w /)).toBeInTheDocument()
    })
    await visit('#/settings', () => region('Kopia zapasowa'))
    await visit('#/interview', () => region('Pytania'))
    await visit('#/tasks', () =>
      screen.findByRole('listitem', { name: 'Sort the shelf' }),
    )
  })
})

describe('Polish wording (FR-11.e)', () => {
  it('FR-11.e no line says whether the owner is a woman or a man', () => {
    // Second-person past and conditional forms, and the usual gendered adjectives.
    const gendered =
      /\p{L}+(łeś|łaś|łbyś|łabyś)(?!\p{L})|(?<!\p{L})(gotow[ya]|pewien|pewna|sam[ai]? jesteś)(?!\p{L})/iu

    expect(lines(pl).filter((line) => gendered.test(line))).toEqual([])
  })
})
