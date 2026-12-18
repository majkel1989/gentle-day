import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import { addPick, addTask, listPicks } from '../data/today.ts'
import { resetDb } from '../test/resetDb.ts'
import { TodayPage } from '../today/TodayPage.tsx'

// A Friday, then the Saturday and the Friday after.
const DAY = '2026-12-18'
const TOMORROW = '2026-12-19'
const NEXT_WEEK = '2026-12-25'

beforeEach(resetDb)

async function own(): Promise<HTMLElement> {
  return screen.findByRole('region', { name: 'Your own things' })
}

function picked(): HTMLElement {
  return screen.getByRole('region', { name: 'Picked for today' })
}

function titles(region: HTMLElement): string[] {
  return within(region)
    .queryAllByRole('heading', { level: 4 })
    .map((heading) => heading.textContent)
}

describe('own things on Today (FR-5)', () => {
  it('FR-5.a offers a one-off task on its day, and not on the day before', async () => {
    await addTask({
      title: 'Post the parcel',
      schedule: { kind: 'once', day: TOMORROW },
    })

    const { rerender } = render(<TodayPage day={DAY} />)
    expect(titles(await own())).toEqual([])

    rerender(<TodayPage day={TOMORROW} />)
    await vi.waitFor(async () => {
      expect(titles(await own())).toEqual(['Post the parcel'])
    })
  })

  it('FR-5.b shows a routine once on its weekday, with no pile from the days it was left', async () => {
    const task = await addTask({
      title: 'Stretch',
      schedule: { kind: 'routine', weekdays: [5] },
    })
    // Picked a week ago and left open.
    await addPick({ day: DAY, ref: { kind: 'task', taskId: task.id } })

    render(<TodayPage day={NEXT_WEEK} />)

    expect(titles(await own())).toEqual(['Stretch'])
    expect(titles(picked())).toEqual([])
  })

  it('FR-4.a picks an own thing as one of the three, then marks it done', async () => {
    await addTask({
      title: 'Stretch',
      tinyStep: 'Stand up',
      schedule: { kind: 'routine', weekdays: [5] },
    })
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)

    await user.click(
      within(await own()).getByRole('button', { name: 'Add to today' }),
    )
    const item = await within(picked()).findByRole('listitem', {
      name: 'Stretch',
    })
    expect(item).toHaveTextContent('First step: Stand up')
    expect(titles(await own())).toEqual([])

    await user.click(within(item).getByRole('button', { name: 'Done' }))

    await vi.waitFor(async () => {
      expect((await listPicks(DAY))[0].status).toBe('done')
    })
    expect(titles(await own())).toEqual([])
  })

  it('FR-4.c offers no shrinking for an own thing without a first step', async () => {
    const task = await addTask({
      title: 'Post the parcel',
      schedule: { kind: 'once', day: DAY },
    })
    await addPick({ day: DAY, ref: { kind: 'task', taskId: task.id } })

    render(<TodayPage day={DAY} />)

    const item = await screen.findByRole('listitem', {
      name: 'Post the parcel',
    })
    expect(item).not.toHaveTextContent('First step')
    expect(item).not.toHaveTextContent('Shrink')
    expect(item).toHaveTextContent('Carry to tomorrow')
  })

  it('links to the place where own things are added and changed', async () => {
    render(<TodayPage day={DAY} />)

    expect(
      within(await own()).getByRole('link', {
        name: 'Add or change your own things',
      }),
    ).toHaveAttribute('href', '#/tasks')
    expect(findBannedWords(document.body.textContent)).toEqual([])
  })
})
