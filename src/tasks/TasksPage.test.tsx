import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import {
  addPick,
  addTask,
  listPicks,
  listTasks,
  markPickDone,
} from '../data/today.ts'
import { db } from '../data/db.ts'
import { resetDb } from '../test/resetDb.ts'
import { TasksPage } from './TasksPage.tsx'

// A Friday.
const DAY = '2026-12-18'

beforeEach(resetDb)

function item(title: string): HTMLElement {
  return screen.getByRole('listitem', { name: title })
}

async function renderPage() {
  render(<TasksPage day={DAY} />)
  await screen.findByRole('button', { name: 'Add it' })
  return userEvent.setup()
}

describe('adding own things (FR-5.a, FR-5.b)', () => {
  it('FR-5.a adds a one-off task for today unless another day is chosen', async () => {
    const user = await renderPage()

    await user.type(screen.getByLabelText('What is it?'), '  Post the parcel  ')
    await user.click(screen.getByRole('button', { name: 'Add it' }))

    expect(
      await screen.findByRole('listitem', { name: 'Post the parcel' }),
    ).toHaveTextContent('Friday 18 December')
    expect(await listTasks()).toEqual([
      expect.objectContaining({
        title: 'Post the parcel',
        schedule: { kind: 'once', day: DAY },
        paused: false,
      }),
    ])
  })

  it('FR-5.a adds a one-off task for a later day, with its first step', async () => {
    const user = await renderPage()

    await user.type(screen.getByLabelText('What is it?'), 'Post the parcel')
    await user.type(
      screen.getByLabelText('Smallest first step (optional)'),
      'Find the tape',
    )
    fireEvent.change(screen.getByLabelText('Day'), {
      target: { value: '2026-12-21' },
    })
    await user.click(screen.getByRole('button', { name: 'Add it' }))

    await screen.findByRole('listitem', { name: 'Post the parcel' })
    expect(await listTasks()).toEqual([
      expect.objectContaining({
        tinyStep: 'Find the tape',
        schedule: { kind: 'once', day: '2026-12-21' },
      }),
    ])
  })

  it('FR-5.a refuses a day in the past with a kind note', async () => {
    const user = await renderPage()

    await user.type(screen.getByLabelText('What is it?'), 'Post the parcel')
    fireEvent.change(screen.getByLabelText('Day'), {
      target: { value: '2026-12-17' },
    })
    await user.click(screen.getByRole('button', { name: 'Add it' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Choose today or a later day.',
    )
    expect(await listTasks()).toEqual([])
  })

  it('FR-5.b adds a routine for the chosen weekdays', async () => {
    const user = await renderPage()

    await user.type(screen.getByLabelText('What is it?'), 'Stretch')
    await user.click(screen.getByLabelText('On some weekdays'))
    await user.click(screen.getByLabelText('Friday'))
    await user.click(screen.getByLabelText('Monday'))
    await user.click(screen.getByRole('button', { name: 'Add it' }))

    expect(
      await screen.findByRole('listitem', { name: 'Stretch' }),
    ).toHaveTextContent('Monday, Friday')
    expect(await listTasks()).toEqual([
      expect.objectContaining({
        schedule: { kind: 'routine', weekdays: [1, 5] },
      }),
    ])
  })

  it('FR-5.b asks for a weekday before keeping a routine', async () => {
    const user = await renderPage()

    await user.type(screen.getByLabelText('What is it?'), 'Stretch')
    await user.click(screen.getByLabelText('On some weekdays'))
    await user.click(screen.getByRole('button', { name: 'Add it' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Choose at least one weekday.',
    )
    expect(await listTasks()).toEqual([])
  })

  it('asks for a few words before keeping anything', async () => {
    const user = await renderPage()

    await user.click(screen.getByRole('button', { name: 'Add it' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Give it a few words.')
    expect(await listTasks()).toEqual([])
  })
})

describe('changing own things (FR-5.c)', () => {
  it('FR-5.c edits the words, the first step and the schedule', async () => {
    const task = await addTask({
      title: 'Stretch',
      tinyStep: 'Stand up',
      schedule: { kind: 'routine', weekdays: [1] },
    })
    const user = await renderPage()

    await user.click(
      within(item('Stretch')).getByRole('button', { name: 'Edit' }),
    )
    const form = screen.getByRole('form', { name: 'Change Stretch' })
    await user.clear(within(form).getByLabelText('What is it?'))
    await user.type(
      within(form).getByLabelText('What is it?'),
      'Stretch gently',
    )
    await user.clear(
      within(form).getByLabelText('Smallest first step (optional)'),
    )
    await user.click(within(form).getByLabelText('Once, on a day'))
    await user.click(within(form).getByRole('button', { name: 'Save changes' }))

    await screen.findByRole('listitem', { name: 'Stretch gently' })
    expect(await listTasks()).toEqual([
      {
        id: task.id,
        title: 'Stretch gently',
        schedule: { kind: 'once', day: DAY },
        paused: false,
      },
    ])
  })

  it('FR-5.c keeps an earlier day when only the words change', async () => {
    await addTask({
      title: 'Post the parcel',
      schedule: { kind: 'once', day: '2026-12-01' },
    })
    const user = await renderPage()

    await user.click(
      within(item('Post the parcel')).getByRole('button', { name: 'Edit' }),
    )
    const form = screen.getByRole('form', { name: 'Change Post the parcel' })
    await user.type(within(form).getByLabelText('What is it?'), ' today')
    await user.click(within(form).getByRole('button', { name: 'Save changes' }))

    await screen.findByRole('listitem', { name: 'Post the parcel today' })
    const [saved] = await listTasks()
    expect(saved.schedule).toEqual({ kind: 'once', day: '2026-12-01' })
  })

  it('FR-5.c pauses and resumes', async () => {
    await addTask({
      title: 'Stretch',
      schedule: { kind: 'routine', weekdays: [5] },
    })
    const user = await renderPage()

    await user.click(
      within(item('Stretch')).getByRole('button', { name: 'Pause' }),
    )
    await vi.waitFor(() => {
      expect(item('Stretch')).toHaveTextContent('Paused')
    })
    expect((await listTasks())[0].paused).toBe(true)

    await user.click(
      within(item('Stretch')).getByRole('button', { name: 'Resume' }),
    )
    await vi.waitFor(() => {
      expect(item('Stretch')).not.toHaveTextContent('Paused')
    })
    expect((await listTasks())[0].paused).toBe(false)
  })

  it('FR-5.c deletes only after a second tap, and takes it off the day it was picked for', async () => {
    const task = await addTask({
      title: 'Stretch',
      schedule: { kind: 'routine', weekdays: [5] },
    })
    await addPick({ day: DAY, ref: { kind: 'task', taskId: task.id } })
    const user = await renderPage()

    await user.click(
      within(item('Stretch')).getByRole('button', { name: 'Delete' }),
    )
    await user.click(
      within(item('Stretch')).getByRole('button', { name: 'Keep it' }),
    )
    expect(await listTasks()).toHaveLength(1)

    await user.click(
      within(item('Stretch')).getByRole('button', { name: 'Delete' }),
    )
    await user.click(
      within(item('Stretch')).getByRole('button', { name: 'Delete for good' }),
    )

    await vi.waitFor(() => {
      expect(screen.queryByRole('listitem', { name: 'Stretch' })).toBeNull()
    })
    expect(await listTasks()).toEqual([])
    expect((await listPicks(DAY))[0].status).toBe('let-go')
  })

  it('FR-5.c leaves a finished one-off task off the list, and keeps its row', async () => {
    const task = await addTask({
      title: 'Post the parcel',
      schedule: { kind: 'once', day: DAY },
    })
    const pick = await addPick({
      day: DAY,
      ref: { kind: 'task', taskId: task.id },
    })
    await markPickDone(pick.id)

    await renderPage()

    expect(
      screen.queryByRole('listitem', { name: 'Post the parcel' }),
    ).toBeNull()
    expect(await listTasks()).toHaveLength(1)
  })

  it('FR-5.c keeps a once-done routine listed after it becomes a one-off for a later day', async () => {
    const task = await addTask({
      title: 'Stretch',
      schedule: { kind: 'once', day: '2026-12-21' },
    })
    // Done a week ago, when it was still a routine.
    const pick = await addPick({
      day: '2026-12-11',
      ref: { kind: 'task', taskId: task.id },
    })
    await markPickDone(pick.id)

    await renderPage()

    expect(item('Stretch')).toBeInTheDocument()
  })

  it('keeps the words in the form when they cannot be saved', async () => {
    vi.spyOn(db.tasks, 'add').mockRejectedValueOnce(new Error('full'))
    vi.spyOn(console, 'error').mockImplementationOnce(() => undefined)
    const user = await renderPage()

    await user.type(screen.getByLabelText('What is it?'), 'Post the parcel')
    await user.click(screen.getByRole('button', { name: 'Add it' }))

    await vi.waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        'That could not be saved just now.',
      )
    })
    expect(screen.getByLabelText('What is it?')).toHaveValue('Post the parcel')
  })

  it('NFR-6 words the page without pressure', async () => {
    await addTask({
      title: 'Post the parcel',
      schedule: { kind: 'once', day: '2026-12-01' },
    })

    await renderPage()

    expect(findBannedWords(document.body.textContent)).toEqual([])
  })
})
