import {
  listIdeaEdits,
  listIdeaLog,
  listIdeaStates,
  listOwnIdeas,
} from '../data/ideas.ts'
import { listOpenedDays, listReflections } from '../data/journey.ts'
import { listDonePicks, listTasks } from '../data/today.ts'
import type { DayKey, PickRef, Reflection } from '../data/types.ts'
import { daysBetween } from '../engine/days.ts'
import { ideasToSuggest } from '../engine/ideas.ts'
import { en, type Messages } from '../i18n/catalogs/en.ts'
import { LIBRARY, type AreaId, type LibraryIdea } from '../library/index.ts'

/** A day with something to look back on. Days without are never listed (FR-9.b). */
export interface HistoryDay {
  day: DayKey
  /** The things tried that day. */
  tried: { key: string; title: string; ideaId?: string }[]
  reflection: Reflection | undefined
}

/**
 * The measures of G-2 (A-6). Each window is counted from day 1, the first opened day, which is never
 * shown: nothing about opened days appears on screen, so G-1 is read from a backup file (D-23).
 */
export interface JourneySummary {
  ideasInFourWeeks: number
  areasInFourWeeks: number
  /** Things tried in two or more separate weeks of the first six. */
  comeBackTo: string[]
}

export interface Journey {
  /** Newest first. */
  days: HistoryDay[]
  /** The names of the ideas saved for later. */
  saved: string[]
  /** Nothing until there is something to sum up. */
  summary: JourneySummary | undefined
  /** One entry for each idea tried on a day, by its area: the stars of the sky (FR-7). */
  stars: (AreaId | undefined)[]
}

interface Try {
  day: DayKey
  ref: PickRef
}

function keyOf(ref: PickRef): string {
  return ref.kind === 'idea'
    ? `idea:${ref.ideaId}`
    : `task:${String(ref.taskId)}`
}

/** The journey, with the built-in ideas and the stand-in names in the language given. */
export async function loadJourney(
  library: readonly LibraryIdea[] = LIBRARY,
  messages: Messages = en,
): Promise<Journey> {
  const [edits, ownIdeas, states, log, done, tasks, reflections, opened] =
    await Promise.all([
      listIdeaEdits(),
      listOwnIdeas(),
      listIdeaStates(),
      listIdeaLog(),
      listDonePicks(),
      listTasks(),
      listReflections(),
      listOpenedDays(),
    ])

  const ideas = new Map<string, { title?: string; area?: AreaId }>(
    ideasToSuggest(library, edits, []).map((idea) => [idea.id, idea]),
  )
  // Own rows include removed ones, which stay in the history (FR-7.b).
  for (const own of ownIdeas) ideas.set(own.id, own)
  const taskTitles = new Map(tasks.map((task) => [task.id, task.title]))

  function titleOf(ref: PickRef): string {
    if (ref.kind === 'task') {
      return taskTitles.get(ref.taskId) ?? messages.journey.ownThing
    }
    return ideas.get(ref.ideaId)?.title ?? messages.journey.triedThing
  }

  // A tried idea is in the log; a done own thing only has its pick.
  const tries: Try[] = [
    ...log
      .filter((entry) => entry.kind === 'tried')
      .map(({ day, ideaId }): Try => ({
        day,
        ref: { kind: 'idea', ideaId },
      })),
    ...done.filter((pick) => pick.ref.kind === 'task'),
  ]

  const byDay = new Map<DayKey, HistoryDay>()
  function historyOf(day: DayKey): HistoryDay {
    const known = byDay.get(day)
    if (known) return known
    const added: HistoryDay = { day, tried: [], reflection: undefined }
    byDay.set(day, added)
    return added
  }
  for (const { day, ref } of tries) {
    const { tried } = historyOf(day)
    const key = keyOf(ref)
    if (!tried.some((item) => item.key === key)) {
      tried.push({
        key,
        title: titleOf(ref),
        ...(ref.kind === 'idea' && { ideaId: ref.ideaId }),
      })
    }
  }
  for (const reflection of reflections) {
    historyOf(reflection.day).reflection = reflection
  }

  const removedIds = new Set(
    ownIdeas.filter((idea) => idea.removed).map((idea) => idea.id),
  )
  const saved = states.flatMap(({ ideaId, saved, hidden }) => {
    const title = ideas.get(ideaId)?.title
    const shown = saved && !hidden && !removedIds.has(ideaId)
    return shown && title !== undefined ? [title] : []
  })

  // Own things have no area, so only ideas become stars.
  const stars = [...byDay.values()].flatMap(({ tried }) =>
    tried.flatMap(({ ideaId }) =>
      ideaId === undefined ? [] : [ideas.get(ideaId)?.area],
    ),
  )

  return {
    stars,
    days: [...byDay.values()].sort((a, b) => b.day.localeCompare(a.day)),
    saved,
    summary: summarise(
      opened,
      tries,
      titleOf,
      (ideaId) => ideas.get(ideaId)?.area,
    ),
  }
}

function summarise(
  opened: readonly DayKey[],
  tries: readonly Try[],
  titleOf: (ref: PickRef) => string,
  areaOf: (ideaId: string) => AreaId | undefined,
): JourneySummary | undefined {
  const startDay = opened.at(0)
  if (startDay === undefined) return undefined
  const within = (day: DayKey, days: number): boolean => {
    const since = daysBetween(startDay, day)
    return since >= 0 && since < days
  }

  const ideaIds = new Set(
    tries.flatMap(({ day, ref }) =>
      ref.kind === 'idea' && within(day, 28) ? [ref.ideaId] : [],
    ),
  )
  const weeks = new Map<string, { ref: PickRef; weeks: Set<number> }>()
  for (const { day, ref } of tries.filter(({ day }) => within(day, 42))) {
    const entry = weeks.get(keyOf(ref)) ?? { ref, weeks: new Set<number>() }
    entry.weeks.add(Math.floor(daysBetween(startDay, day) / 7))
    weeks.set(keyOf(ref), entry)
  }

  const comeBackTo = [...weeks.values()]
    .filter((entry) => entry.weeks.size >= 2)
    .map((entry) => titleOf(entry.ref))
  if (ideaIds.size === 0 && comeBackTo.length === 0) return undefined
  return {
    ideasInFourWeeks: ideaIds.size,
    areasInFourWeeks: new Set([...ideaIds].flatMap((id) => areaOf(id) ?? []))
      .size,
    comeBackTo,
  }
}
