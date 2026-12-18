import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import { listIdeaLog } from '../data/ideas.ts'
import { getSetting } from '../data/settings.ts'
import { addPick, addTask, listPicks, listTasks } from '../data/today.ts'
import { LIBRARY, type LibraryIdea } from '../library/index.ts'
import { resetDb } from '../test/resetDb.ts'
import { TodayPage } from '../today/TodayPage.tsx'

const DAY = '2026-12-10'
const TOMORROW = '2026-12-11'
const MINUTE = 60_000
const START = new Date('2026-12-10T12:00:00')

beforeEach(async () => {
  await resetDb()
  // Only the clock is faked, so the database and the page's own ticking keep working.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(START)
})

afterEach(() => {
  vi.useRealTimers()
})

function later(milliseconds: number): void {
  vi.setSystemTime(new Date(START.getTime() + milliseconds))
}

function region(name: string): HTMLElement {
  return screen.getByRole('region', { name })
}

async function findRegion(name: string): Promise<HTMLElement> {
  return screen.findByRole('region', { name })
}

function ideaTitled(title: string): LibraryIdea {
  const idea = LIBRARY.find((candidate) => candidate.title === title)
  if (idea === undefined) throw new Error(`no idea called "${title}"`)
  return idea
}

async function suggestionItems(): Promise<HTMLElement[]> {
  const ideas = await findRegion('A few ideas')
  return within(ideas).findAllByRole('listitem')
}

function titleOf(item: HTMLElement): string {
  return within(item).getByRole('heading', { level: 4 }).textContent
}

async function firstSuggestion(): Promise<HTMLElement> {
  const [item] = await suggestionItems()
  return item
}

type User = ReturnType<typeof userEvent.setup>

async function stuckOn(user: User, item: HTMLElement): Promise<void> {
  await user.click(within(item).getByRole('button', { name: "I'm stuck" }))
}

async function startFiveMinutes(user: User, item: HTMLElement): Promise<void> {
  await stuckOn(user, item)
  await user.click(
    within(item).getByRole('button', { name: 'Just five minutes' }),
  )
  await findRegion('Five minutes')
}

function timerText(): string {
  return within(region('Five minutes')).getByRole('timer').textContent
}

function timerButton(name: string): HTMLElement {
  return within(region('Five minutes')).getByRole('button', { name })
}

async function timeIsUp(): Promise<void> {
  await vi.waitFor(
    () => {
      expect(timerButton('Stop here')).toBeInTheDocument()
    },
    { timeout: 3000 },
  )
}

async function noTimer(): Promise<void> {
  await vi.waitFor(() => {
    expect(screen.queryByRole('region', { name: 'Five minutes' })).toBeNull()
  })
}

/** Starts five minutes on the first suggestion, closes Today and opens it again later. */
async function reopenAfter(user: User, milliseconds: number): Promise<string> {
  const { unmount } = render(<TodayPage day={DAY} />)
  const item = await firstSuggestion()
  const title = titleOf(item)
  await startFiveMinutes(user, item)
  unmount()
  later(milliseconds)
  render(<TodayPage day={DAY} />)
  await findRegion('Five minutes')
  return title
}

function pageText(): string {
  return document.body.textContent
}

describe("I'm stuck (FR-6.a)", () => {
  it('FR-6.a shows the tiny first step of a suggestion', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    const item = await firstSuggestion()
    const step = ideaTitled(titleOf(item)).tinyStep

    expect(item.textContent).not.toContain(step)
    await stuckOn(user, item)

    expect(within(item).getByText(`Start here: ${step}`)).toBeInTheDocument()
  })

  it('FR-6.a shows the tiny first step of the surprise and of a pick', async () => {
    const user = userEvent.setup()
    const [first] = LIBRARY
    await addPick({ day: DAY, ref: { kind: 'idea', ideaId: first.id } })
    render(<TodayPage day={DAY} />)

    const surprise = await findRegion("Today's surprise")
    await stuckOn(user, surprise)
    const title = titleOf(surprise)
    expect(
      within(surprise).getByText(`Start here: ${ideaTitled(title).tinyStep}`),
    ).toBeInTheDocument()

    const [pick] = within(region('Picked for today')).getAllByRole('listitem')
    await stuckOn(user, pick)
    expect(
      within(pick).getByText(`Start here: ${first.tinyStep}`),
    ).toBeInTheDocument()
  })

  it('FR-6.a asks for a first step on an own thing without one, and saves it', async () => {
    const user = userEvent.setup()
    await addTask({
      title: 'Sort the shelf',
      schedule: { kind: 'once', day: DAY },
    })
    render(<TodayPage day={DAY} />)
    const own = await findRegion('Your own things')
    const [item] = within(own).getAllByRole('listitem')
    await stuckOn(user, item)

    const field = within(item).getByRole('textbox', {
      name: 'The smallest thing you could do in two minutes',
    })
    await user.type(field, '  ')
    await user.click(within(item).getByRole('button', { name: 'Keep it' }))
    expect(within(item).getByRole('alert')).toHaveTextContent(
      'Give it a few words.',
    )

    await user.type(field, 'Take one thing down')
    await user.click(within(item).getByRole('button', { name: 'Keep it' }))

    expect(
      await within(item).findByText('Start here: Take one thing down'),
    ).toBeInTheDocument()
    expect(await listTasks()).toMatchObject([
      { title: 'Sort the shelf', tinyStep: 'Take one thing down' },
    ])
    expect(findBannedWords(pageText())).toEqual([])
  })
})

describe('Just five minutes (FR-6.b)', () => {
  it('FR-6.b starts a visible timer and stores when it started', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    const item = await firstSuggestion()
    const title = titleOf(item)

    await startFiveMinutes(user, item)

    expect(timerText()).toBe('5:00')
    expect(within(region('Five minutes')).getByText(title)).toBeInTheDocument()
    expect(await getSetting('fiveMinutes')).toEqual({
      day: DAY,
      startedAt: START.toISOString(),
      ref: { kind: 'idea', ideaId: ideaTitled(title).id },
      keepGoing: false,
    })
  })

  it('FR-6.b counts from the start time after the app was closed', async () => {
    const user = userEvent.setup()
    await reopenAfter(user, 2 * MINUTE)

    expect(timerText()).toBe('3:00')
  })

  it('FR-6.b is finished when the app is opened again the next day', async () => {
    const user = userEvent.setup()
    await reopenAfter(user, 26 * 60 * MINUTE)

    expect(timerText()).toBe('0:00')
    expect(timerButton('Stop here')).toBeInTheDocument()
  })

  it('FR-6.b offers to stop or keep going when the time ends on screen', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    await startFiveMinutes(user, await firstSuggestion())
    expect(
      within(region('Five minutes')).queryByRole('button', {
        name: 'Stop here',
      }),
    ).toBeNull()

    later(5 * MINUTE)
    await timeIsUp()

    expect(timerButton('Keep going')).toBeInTheDocument()
    expect(region('Five minutes')).toHaveTextContent("That's five minutes.")
    expect(findBannedWords(pageText())).toEqual([])
  })

  it('FR-6.b stopping counts as tried, with a kind note', async () => {
    const user = userEvent.setup()
    const title = await reopenAfter(user, 6 * MINUTE)

    await user.click(timerButton('Stop here'))

    await noTimer()
    const ideaId = ideaTitled(title).id
    expect(await listIdeaLog()).toMatchObject([
      { ideaId, kind: 'tried', day: DAY },
    ])
    expect(await listPicks(DAY)).toMatchObject([
      { ref: { kind: 'idea', ideaId }, status: 'done' },
    ])
    expect(await getSetting('fiveMinutes')).toBeUndefined()
    expect(
      screen.getByText('Stopped there. Five minutes is a real start.'),
    ).toBeInTheDocument()
    expect(findBannedWords(pageText())).toEqual([])
  })

  it('FR-6.b stopping on a pick marks that pick done, without a second one', async () => {
    const user = userEvent.setup()
    const task = await addTask({
      title: 'Sort the shelf',
      tinyStep: 'Take one thing down',
      schedule: { kind: 'once', day: DAY },
    })
    await addPick({ day: DAY, ref: { kind: 'task', taskId: task.id } })
    render(<TodayPage day={DAY} />)
    const picks = await findRegion('Picked for today')
    const [item] = within(picks).getAllByRole('listitem')
    await startFiveMinutes(user, item)

    later(5 * MINUTE)
    await timeIsUp()
    await user.click(timerButton('Stop here'))

    await noTimer()
    const after = await listPicks(DAY)
    expect(after).toHaveLength(1)
    expect(after).toMatchObject([{ status: 'done' }])
  })

  it('FR-6.b counts a try even when three things are already open', async () => {
    const user = userEvent.setup()
    for (const idea of LIBRARY.slice(0, 3)) {
      await addPick({ day: DAY, ref: { kind: 'idea', ideaId: idea.id } })
    }
    await reopenAfter(user, 5 * MINUTE)

    await user.click(timerButton('Stop here'))

    await noTimer()
    expect(await listIdeaLog()).toMatchObject([{ kind: 'tried' }])
    expect(await listPicks(DAY)).toHaveLength(4)
  })

  it('FR-6.b keeps going for as long as the owner likes, also after closing', async () => {
    const user = userEvent.setup()
    await reopenAfter(user, 5 * MINUTE)

    await user.click(timerButton('Keep going'))

    await vi.waitFor(() => {
      expect(region('Five minutes')).toHaveTextContent(
        'Carry on for as long as you like.',
      )
    })
    expect(await getSetting('fiveMinutes')).toMatchObject({ keepGoing: true })
    await user.click(timerButton('Stop here'))
    await noTimer()
    expect(await listIdeaLog()).toMatchObject([{ kind: 'tried' }])
  })

  it('FR-6.b can be put away, which records nothing', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    await startFiveMinutes(user, await firstSuggestion())

    await user.click(timerButton('Not now'))

    await noTimer()
    expect(await getSetting('fiveMinutes')).toBeUndefined()
    expect(await listIdeaLog()).toEqual([])
    expect(await listPicks(DAY)).toEqual([])
  })
})

describe('Low energy today (FR-6.c)', () => {
  function toggle(): HTMLElement {
    return screen.getByRole('checkbox', { name: 'Low energy today' })
  }

  async function suggestedEnergies(): Promise<string[]> {
    return (await suggestionItems()).map(
      (item) => ideaTitled(titleOf(item)).energy,
    )
  }

  it('FR-6.c swaps the suggestions for low-energy ones, for today only', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<TodayPage day={DAY} />)
    await suggestionItems()
    expect(toggle()).not.toBeChecked()

    await user.click(toggle())

    await vi.waitFor(async () => {
      expect(await suggestedEnergies()).toEqual(['low', 'low', 'low'])
    })
    expect(await getSetting('energyToday')).toEqual({ day: DAY, level: 'low' })
    unmount()

    const second = render(<TodayPage day={DAY} />)
    await suggestionItems()
    expect(toggle()).toBeChecked()
    second.unmount()

    render(<TodayPage day={TOMORROW} />)
    await suggestionItems()
    expect(toggle()).not.toBeChecked()
  })

  it('FR-6.c brings the usual ideas back when switched off', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    const usual = (await suggestionItems()).map(titleOf)

    await user.click(toggle())
    await vi.waitFor(() => {
      expect(toggle()).toBeChecked()
    })
    await user.click(toggle())

    await vi.waitFor(async () => {
      expect((await suggestionItems()).map(titleOf)).toEqual(usual)
    })
    expect(toggle()).not.toBeChecked()
  })
})
