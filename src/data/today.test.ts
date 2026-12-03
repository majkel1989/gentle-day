import { beforeEach, describe, expect, it } from 'vitest'
import { resetDb } from '../test/resetDb.ts'
import { listIdeaLog, listIdeaStates } from './ideas.ts'
import {
  addPick,
  addPickIfRoom,
  addTask,
  carryPick,
  listPicks,
  listTasks,
  markPickDone,
  MAX_OPEN_PICKS,
  parkPick,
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

describe("today's picks as the Today page changes them", () => {
  const DAY = '2026-12-10'

  it('FR-4.a adds a pick while fewer than three are open, and refuses a fourth', async () => {
    expect(MAX_OPEN_PICKS).toBe(3)
    for (const ideaId of ['body-001', 'mind-001', 'home-001']) {
      expect(
        await addPickIfRoom({ day: DAY, ref: { kind: 'idea', ideaId } }),
      ).toBeDefined()
    }

    const fourth = await addPickIfRoom({
      day: DAY,
      ref: { kind: 'idea', ideaId: 'nature-001' },
    })

    expect(fourth).toBeUndefined()
    expect(await listPicks(DAY)).toHaveLength(3)
  })

  it('FR-4.a makes room again once a pick is done or let go', async () => {
    const [first, second] = await Promise.all(
      ['body-001', 'mind-001'].map((ideaId) =>
        addPick({ day: DAY, ref: { kind: 'idea', ideaId } }),
      ),
    )
    await addPick({ day: DAY, ref: { kind: 'idea', ideaId: 'home-001' } })

    await markPickDone(first.id)
    await updatePick(second.id, { status: 'let-go' })

    for (const ideaId of ['nature-001', 'skills-001']) {
      expect(
        await addPickIfRoom({ day: DAY, ref: { kind: 'idea', ideaId } }),
      ).toBeDefined()
    }
  })

  it('FR-4.c marks a picked idea done and notes it as tried that day', async () => {
    const pick = await addPick({ day: DAY, ref: IDEA_REF })

    await markPickDone(pick.id)

    expect((await listPicks(DAY))[0]?.status).toBe('done')
    expect(await listIdeaLog()).toMatchObject([
      { ideaId: 'body-001', kind: 'tried', day: DAY },
    ])
  })

  it('FR-4.c carries a pick to tomorrow: today keeps it as carried, tomorrow gets it open with one more carry', async () => {
    const pick = await addPick({ day: DAY, ref: IDEA_REF })
    await updatePick(pick.id, { shrunk: true, carriedCount: 2 })

    await carryPick(pick.id, '2026-12-11')

    expect(await listPicks(DAY)).toMatchObject([{ status: 'carried' }])
    expect(await listPicks('2026-12-11')).toMatchObject([
      { ref: IDEA_REF, status: 'open', carriedCount: 3, shrunk: true },
    ])
  })

  it('FR-4.d parks a picked idea: saved for later and off today', async () => {
    const pick = await addPick({ day: DAY, ref: IDEA_REF })

    await parkPick(pick.id)

    expect(await listPicks(DAY)).toMatchObject([{ status: 'let-go' }])
    expect(await listIdeaStates()).toEqual([
      { ideaId: 'body-001', saved: true, hidden: false },
    ])
  })

  it('FR-4.c changes nothing when a pick is no longer open, so a second tap counts nothing twice', async () => {
    const pick = await addPick({ day: DAY, ref: IDEA_REF })
    await markPickDone(pick.id)

    await markPickDone(pick.id)
    await carryPick(pick.id, '2026-12-11')

    expect(await listIdeaLog()).toHaveLength(1)
    expect(await listPicks(DAY)).toMatchObject([{ status: 'done' }])
    expect(await listPicks('2026-12-11')).toEqual([])
  })

  it('changes nothing when a pick to carry or mark done is no longer there', async () => {
    await expect(carryPick(404, '2026-12-11')).rejects.toThrow()
    await expect(markPickDone(404)).rejects.toThrow()
    expect(await listIdeaLog()).toEqual([])
    expect(await listPicks('2026-12-11')).toEqual([])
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
