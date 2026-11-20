import { beforeEach, describe, expect, it } from 'vitest'
import { resetDb } from '../test/resetDb.ts'
import {
  addPick,
  addTask,
  listPicks,
  listTasks,
  removePick,
  removeTask,
  updatePick,
  updateTask,
} from './today.ts'

beforeEach(resetDb)

const IDEA_REF = { kind: 'idea', ideaId: 'body-001' } as const

describe("today's picks", () => {
  it('FR-4.a lists only the picks of the asked day, in the order they were added', async () => {
    await addPick({ day: '2026-11-20', ref: IDEA_REF })
    await addPick({
      day: '2026-11-20',
      ref: { kind: 'task', taskId: 7 },
    })
    await addPick({ day: '2026-11-21', ref: IDEA_REF })

    const picks = await listPicks('2026-11-20')

    expect(picks.map((pick) => pick.ref)).toEqual([
      IDEA_REF,
      { kind: 'task', taskId: 7 },
    ])
  })

  it('FR-4.c a new pick starts open, not carried and not shrunk', async () => {
    const pick = await addPick({ day: '2026-11-20', ref: IDEA_REF })

    expect(pick).toMatchObject({
      day: '2026-11-20',
      status: 'open',
      carriedCount: 0,
      shrunk: false,
    })
  })

  it('FR-4.c a pick can be marked done, shrunk or carried, and keeps its other fields', async () => {
    const pick = await addPick({ day: '2026-11-20', ref: IDEA_REF })

    await updatePick(pick.id, { status: 'done' })
    await updatePick(pick.id, { shrunk: true, carriedCount: 3 })

    expect(await listPicks('2026-11-20')).toEqual([
      {
        id: pick.id,
        day: '2026-11-20',
        ref: IDEA_REF,
        status: 'done',
        shrunk: true,
        carriedCount: 3,
      },
    ])
  })

  it('FR-4.a a removed pick is gone', async () => {
    const pick = await addPick({ day: '2026-11-20', ref: IDEA_REF })

    await removePick(pick.id)

    expect(await listPicks('2026-11-20')).toEqual([])
  })
})

describe('own tasks and routines', () => {
  it('FR-5.a keeps a one-off task for a day', async () => {
    const task = await addTask({
      title: 'Post the parcel',
      schedule: { kind: 'once', day: '2026-11-25' },
    })

    expect(task).toMatchObject({ title: 'Post the parcel', paused: false })
    expect(await listTasks()).toEqual([task])
  })

  it('FR-5.b keeps a routine with its weekdays', async () => {
    await addTask({
      title: 'Stretch',
      schedule: { kind: 'routine', weekdays: [1, 3, 5] },
    })

    const [task] = await listTasks()

    expect(task.schedule).toEqual({ kind: 'routine', weekdays: [1, 3, 5] })
  })

  it('FR-5.c edits and pauses a task without touching the rest', async () => {
    const task = await addTask({
      title: 'Stretch',
      schedule: { kind: 'routine', weekdays: [1] },
    })

    await updateTask(task.id, { title: 'Stretch gently', tinyStep: 'Stand up' })
    await updateTask(task.id, { paused: true })

    expect(await listTasks()).toEqual([
      {
        id: task.id,
        title: 'Stretch gently',
        tinyStep: 'Stand up',
        schedule: { kind: 'routine', weekdays: [1] },
        paused: true,
      },
    ])
  })

  it('FR-5.c deletes a task', async () => {
    const task = await addTask({
      title: 'Stretch',
      schedule: { kind: 'routine', weekdays: [1] },
    })

    await removeTask(task.id)

    expect(await listTasks()).toEqual([])
  })
})
