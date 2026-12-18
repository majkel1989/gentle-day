import { db } from './db.ts'
import { setIdeaState } from './ideas.ts'
import type { DayKey, DayPick, PickRef, Task, TaskSchedule } from './types.ts'

export function listPicks(day: DayKey): Promise<DayPick[]> {
  // Primary-key order is the order they were added.
  return db.picks.where('day').equals(day).sortBy('id')
}

export async function addPick(input: {
  day: DayKey
  ref: PickRef
}): Promise<DayPick> {
  const pick = {
    ...input,
    status: 'open',
    carriedCount: 0,
    shrunk: false,
  } as const
  const id = await db.picks.add(pick)
  return { id, ...pick }
}

/** How many picks a day holds at once while they are open (FR-4.a). */
export const MAX_OPEN_PICKS = 3

/** Adds a pick unless the day already holds three open ones; then it returns nothing (FR-4.a). */
export async function addPickIfRoom(input: {
  day: DayKey
  ref: PickRef
}): Promise<DayPick | undefined> {
  return db.transaction('rw', db.picks, async () => {
    const open = await db.picks
      .where('day')
      .equals(input.day)
      .filter((pick) => pick.status === 'open')
      .count()
    return open < MAX_OPEN_PICKS ? addPick(input) : undefined
  })
}

async function getPick(id: number): Promise<DayPick> {
  const pick = await db.picks.get(id)
  if (pick === undefined) throw new Error(`Pick ${String(id)} is not there.`)
  return pick
}

/**
 * Marks a pick done. A picked idea then counts as tried that day, for the history and the sky (FR-4.c).
 * Only an open pick changes, here and in `carryPick`, so a screen that is out of date counts nothing twice.
 */
export async function markPickDone(id: number): Promise<void> {
  await db.transaction('rw', db.picks, db.ideaLog, async () => {
    const pick = await getPick(id)
    if (pick.status !== 'open') return
    await db.picks.update(id, { status: 'done' })
    if (pick.ref.kind === 'idea') {
      await db.ideaLog.add({
        ideaId: pick.ref.ideaId,
        kind: 'tried',
        day: pick.day,
      })
    }
  })
}

function sameRef(a: PickRef, b: PickRef): boolean {
  if (a.kind === 'idea') return b.kind === 'idea' && a.ideaId === b.ideaId
  return b.kind === 'task' && a.taskId === b.taskId
}

/**
 * Counts something as tried on a day: its open pick is marked done, or a done one is added. A done pick
 * takes none of the three places, so a try always counts (FR-6.b).
 */
export async function markTried(day: DayKey, ref: PickRef): Promise<void> {
  await db.transaction('rw', db.picks, db.ideaLog, async () => {
    const picks = (await listPicks(day)).filter((pick) =>
      sameRef(pick.ref, ref),
    )
    if (picks.some((pick) => pick.status === 'done')) return
    const open =
      picks.find((pick) => pick.status === 'open') ??
      (await addPick({ day, ref }))
    await markPickDone(open.id)
  })
}

/**
 * Moves a pick to another day. The old day keeps it as carried, and the new day gets it open, shrunk
 * or not as it was, with one more carry, so a pick that keeps moving can be noticed (FR-4.c, FR-4.d).
 */
export async function carryPick(id: number, toDay: DayKey): Promise<void> {
  await db.transaction('rw', db.picks, async () => {
    const pick = await getPick(id)
    if (pick.status !== 'open') return
    await db.picks.update(id, { status: 'carried' })
    await db.picks.add({
      day: toDay,
      ref: pick.ref,
      status: 'open',
      carriedCount: pick.carriedCount + 1,
      shrunk: pick.shrunk,
    })
  })
}

/** Takes a picked idea off its day and saves it for later (FR-4.d). */
export async function parkPick(id: number): Promise<void> {
  await db.transaction('rw', db.picks, db.ideaStates, async () => {
    const pick = await getPick(id)
    await db.picks.update(id, { status: 'let-go' })
    if (pick.ref.kind === 'idea') {
      await setIdeaState(pick.ref.ideaId, { saved: true })
    }
  })
}

export async function updatePick(
  id: number,
  changes: Partial<Omit<DayPick, 'id'>>,
): Promise<void> {
  await db.picks.update(id, changes)
}

export function removePick(id: number): Promise<void> {
  return db.picks.delete(id)
}

export function listTasks(): Promise<Task[]> {
  return db.tasks.toArray()
}

export async function addTask(input: {
  title: string
  tinyStep?: string
  schedule: TaskSchedule
}): Promise<Task> {
  const task = { ...input, paused: false }
  const id = await db.tasks.add(task)
  return { id, ...task }
}

export async function updateTask(
  id: number,
  changes: Partial<Omit<Task, 'id'>>,
): Promise<void> {
  await db.tasks.update(id, changes)
}

/** Writes the whole row, so a field taken out of it, such as the first step, goes too (FR-5.c). */
export async function replaceTask(task: Task): Promise<void> {
  await db.tasks.put(task)
}

/** Deletes an own thing and takes it off any day where it is still open, so no unseen place stays. */
export async function removeTask(id: number): Promise<void> {
  await db.transaction('rw', db.tasks, db.picks, async () => {
    await db.tasks.delete(id)
    await db.picks
      .filter(
        (pick) =>
          pick.status === 'open' &&
          pick.ref.kind === 'task' &&
          pick.ref.taskId === id,
      )
      .modify({ status: 'let-go' })
  })
}

export function listDonePicks(): Promise<DayPick[]> {
  return db.picks.filter((pick) => pick.status === 'done').toArray()
}

/** For each own thing marked done, the latest day it was done. */
export async function lastDoneDayByTask(): Promise<Map<number, DayKey>> {
  const done = await listDonePicks()
  const lastDone = new Map<number, DayKey>()
  for (const { ref, day } of done) {
    if (ref.kind !== 'task') continue
    const known = lastDone.get(ref.taskId)
    if (known === undefined || day > known) lastDone.set(ref.taskId, day)
  }
  return lastDone
}
