import { db } from './db.ts'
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

export function removeTask(id: number): Promise<void> {
  return db.tasks.delete(id)
}
