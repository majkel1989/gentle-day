import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import { logIdea, removeOwnIdea, saveOwnIdea } from '../data/ideas.ts'
import {
  getReflection,
  recordOpenedDay,
  saveReflection,
} from '../data/journey.ts'
import { addPick, addTask, markPickDone, removeTask } from '../data/today.ts'
import { addDays } from '../engine/days.ts'
import { LIBRARY } from '../library/index.ts'
import { resetDb } from '../test/resetDb.ts'
import { TodayPage } from '../today/TodayPage.tsx'
import { JourneyPage } from './JourneyPage.tsx'
import { questionFor, REFLECTION_QUESTIONS } from './questions.ts'

const DAY = '2026-12-18'

beforeEach(async () => {
  await resetDb()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 18, 18, 0))
})

afterEach(() => {
  vi.useRealTimers()
})

const [FIRST, SECOND] = LIBRARY

async function tried(day: string, ideaId: string): Promise<void> {
  const pick = await addPick({ day, ref: { kind: 'idea', ideaId } })
  await markPickDone(pick.id)
}

async function triedTask(day: string, title: string): Promise<number> {
  const task = await addTask({ title, schedule: { kind: 'once', day } })
  const pick = await addPick({ day, ref: { kind: 'task', taskId: task.id } })
  await markPickDone(pick.id)
  return task.id
}

async function renderToday() {
  render(<TodayPage day={DAY} />)
  await screen.findByRole('heading', { name: 'A few ideas' })
  return userEvent.setup()
}

async function renderJourney() {
  const view = render(<JourneyPage />)
  await screen.findByRole('heading', { name: 'Looking back' })
  return { user: userEvent.setup(), ...view }
}

function dayCard(name: string): HTMLElement {
  return screen.getByRole('listitem', { name })
}

const reflectionHeading = { name: 'One line about today' }

describe('the evening question', () => {
  it('FR-9.a is not offered before the late afternoon', async () => {
    vi.setSystemTime(new Date(2026, 11, 18, 15, 59))
    await renderToday()

    expect(screen.queryByRole('heading', reflectionHeading)).toBeNull()
  })

  it('FR-9.a is offered from the late afternoon, and keeps one line', async () => {
    vi.setSystemTime(new Date(2026, 11, 18, 16, 0))
    const user = await renderToday()

    const field = await screen.findByRole('textbox', {
      name: questionFor(DAY).text,
    })
    await user.type(field, '  The light on the water.  ')
    await user.click(screen.getByRole('button', { name: 'Keep these words' }))

    expect(
      await screen.findByText('The light on the water.', { selector: 'p' }),
    ).toBeVisible()
    expect(await getReflection(DAY)).toEqual({
      day: DAY,
      questionId: questionFor(DAY).id,
      text: 'The light on the water.',
    })
  })

  it('FR-9.a leaving it empty is fine and keeps nothing', async () => {
    const user = await renderToday()

    await user.click(
      await screen.findByRole('button', { name: 'Keep these words' }),
    )

    expect(await getReflection(DAY)).toBeUndefined()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('FR-9.a varies from day to day', () => {
    const ids = Array.from(
      { length: 40 },
      (_, offset) => questionFor(addDays(DAY, offset)).id,
    )

    ids.slice(1).forEach((id, index) => {
      expect(id).not.toBe(ids[index])
    })
    expect(new Set(ids).size).toBe(REFLECTION_QUESTIONS.length)
  })

  it('FR-9.c can be edited and deleted on Today', async () => {
    await saveReflection(DAY, questionFor(DAY).id, 'First words')
    const user = await renderToday()
    const question = { name: questionFor(DAY).text }

    await user.click(await screen.findByRole('button', { name: 'Edit' }))
    await user.clear(screen.getByRole('textbox', question))
    await user.type(screen.getByRole('textbox', question), 'Better words')
    await user.click(screen.getByRole('button', { name: 'Keep these words' }))

    expect(
      await screen.findByText('Better words', { selector: 'p' }),
    ).toBeVisible()
    expect((await getReflection(DAY))?.text).toBe('Better words')

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    await user.click(screen.getByRole('button', { name: 'Delete for good' }))

    expect(await screen.findByRole('textbox', question)).toHaveValue('')
    expect(await getReflection(DAY)).toBeUndefined()
  })
})

describe('the history', () => {
  it('FR-9.b lists days newest first with what was tried and the reflection', async () => {
    await tried('2026-12-10', FIRST.id)
    await saveReflection('2026-12-12', 'small-joy', 'A quiet tea')
    await triedTask('2026-12-15', 'Water the plants')
    await tried('2026-12-15', SECOND.id)
    await renderJourney()

    const days = within(screen.getByRole('list', { name: 'Days' }))
      .getAllByRole('heading', { level: 4 })
      .map((heading) => heading.textContent)
    expect(days).toEqual([
      'Tuesday 15 December',
      'Saturday 12 December',
      'Thursday 10 December',
    ])
    const newest = within(dayCard('Tuesday 15 December'))
    expect(newest.getByText('Water the plants')).toBeVisible()
    expect(newest.getByText(SECOND.title)).toBeVisible()
    expect(
      within(dayCard('Saturday 12 December')).getByText('A quiet tea'),
    ).toBeVisible()
  })

  it('FR-9.b shows no day without activity and no count of what was not done', async () => {
    await recordOpenedDay('2026-12-11')
    await addPick({
      day: '2026-12-11',
      ref: { kind: 'idea', ideaId: SECOND.id },
    })
    await logIdea(SECOND.id, 'skipped', '2026-12-11')
    await tried('2026-12-10', FIRST.id)
    const { container } = await renderJourney()

    expect(screen.queryByText('Friday 11 December')).toBeNull()
    expect(screen.queryByText(SECOND.title)).toBeNull()
    expect(findBannedWords(container.textContent)).toEqual([])
  })

  it('FR-9.b says calmly when there is nothing yet', async () => {
    const { container } = await renderJourney()

    expect(screen.getByText(/Nothing here yet/)).toBeVisible()
    expect(findBannedWords(container.textContent)).toEqual([])
  })

  it('FR-9.b keeps deleted own ideas and things in the history', async () => {
    const own = await saveOwnIdea({
      title: 'Learn to juggle',
      area: 'skills',
      minutes: 10,
      energy: 'medium',
      tinyStep: 'Find two socks',
    })
    await tried('2026-12-10', own.id)
    await removeOwnIdea(own.id)
    await removeTask(await triedTask('2026-12-09', 'Sort one drawer'))
    await renderJourney()

    expect(screen.getByText('Learn to juggle')).toBeVisible()
    expect(screen.getByText('Something of your own')).toBeVisible()
  })

  it('FR-9.b shows earlier days on request', async () => {
    for (let offset = 1; offset <= 16; offset += 1) {
      await saveReflection(
        addDays(DAY, -offset),
        'small-joy',
        `Note ${String(offset)}`,
      )
    }
    const { user } = await renderJourney()

    expect(screen.queryByText('Note 16')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Show earlier days' }))
    expect(screen.getByText('Note 16')).toBeVisible()
  })

  it('FR-9.c a reflection can be edited and deleted in the history', async () => {
    await saveReflection('2026-12-12', 'small-joy', 'A quiet tea')
    const { user } = await renderJourney()
    const card = () => within(dayCard('Saturday 12 December'))

    await user.click(card().getByRole('button', { name: 'Edit' }))
    await user.clear(card().getByRole('textbox'))
    await user.type(card().getByRole('textbox'), 'A long quiet tea')
    await user.click(card().getByRole('button', { name: 'Keep these words' }))

    expect(
      await screen.findByText('A long quiet tea', { selector: 'p' }),
    ).toBeVisible()
    expect((await getReflection('2026-12-12'))?.questionId).toBe('small-joy')

    await user.click(card().getByRole('button', { name: 'Delete' }))
    await user.click(card().getByRole('button', { name: 'Delete for good' }))

    expect(await screen.findByText(/Nothing here yet/)).toBeVisible()
    expect(await getReflection('2026-12-12')).toBeUndefined()
  })
})

describe('your journey', () => {
  it('A-6 sums up the goal measures, closed until asked for', async () => {
    for (const day of ['2026-12-01', '2026-12-02', '2026-12-04']) {
      await recordOpenedDay(day)
    }
    await recordOpenedDay('2026-12-09') // outside the first week
    await tried('2026-12-02', FIRST.id)
    await tried('2026-12-09', FIRST.id)
    const { user, container } = await renderJourney()

    const areas = screen.getByText(
      'Different ideas tried in the first four weeks: 1. Areas: 1.',
    )
    expect(areas).not.toBeVisible()
    await user.click(screen.getByText('Your journey so far'))

    expect(areas).toBeVisible()
    // Nothing about the opened days appears on screen (D-23).
    expect(container.textContent).not.toMatch(/opened|1 December/i)
    expect(
      screen.getByText(`Tried in more than one week: ${FIRST.title}.`),
    ).toBeVisible()
    expect(findBannedWords(container.textContent)).toEqual([])
  })
})
