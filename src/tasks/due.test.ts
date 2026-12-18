import { describe, expect, it } from 'vitest'
import type { Task, TaskSchedule } from '../data/types.ts'
import { tasksDueOn } from './due.ts'

// 2026-12-18 is a Friday (weekday 5).
const FRIDAY = '2026-12-18'
const SATURDAY = '2026-12-19'
const NEXT_FRIDAY = '2026-12-25'

function task(id: number, schedule: TaskSchedule, paused = false): Task {
  return { id, title: `Task ${String(id)}`, schedule, paused }
}

function idsDueOn(tasks: Task[], day: string): number[] {
  return tasksDueOn(tasks, day).map((due) => due.id)
}

describe('tasksDueOn (FR-5)', () => {
  it('FR-5.a gives a one-off task on its own day only, never on a later one', () => {
    const tasks = [task(1, { kind: 'once', day: SATURDAY })]

    expect(idsDueOn(tasks, FRIDAY)).toEqual([])
    expect(idsDueOn(tasks, SATURDAY)).toEqual([1])
    expect(idsDueOn(tasks, NEXT_FRIDAY)).toEqual([])
  })

  it('FR-5.b gives a routine once on each of its weekdays, however many days went by', () => {
    const tasks = [task(1, { kind: 'routine', weekdays: [5] })]

    expect(idsDueOn(tasks, FRIDAY)).toEqual([1])
    expect(idsDueOn(tasks, SATURDAY)).toEqual([])
    expect(idsDueOn(tasks, NEXT_FRIDAY)).toEqual([1])
  })

  it('FR-5.b never gives a routine with no weekdays', () => {
    const tasks = [task(1, { kind: 'routine', weekdays: [] })]

    expect(idsDueOn(tasks, FRIDAY)).toEqual([])
  })

  it('FR-5.c leaves out paused tasks and routines', () => {
    const tasks = [
      task(1, { kind: 'once', day: FRIDAY }, true),
      task(2, { kind: 'routine', weekdays: [5] }, true),
      task(3, { kind: 'routine', weekdays: [5] }),
    ]

    expect(idsDueOn(tasks, FRIDAY)).toEqual([3])
  })
})
