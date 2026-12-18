import {
  listIdeaEdits,
  listIdeaLog,
  listIdeaStates,
  listOwnIdeas,
  logIdea,
  setIdeaState,
} from '../data/ideas.ts'
import { getInterviewAnswers } from '../data/interview.ts'
import { clearSetting, getSetting, setSetting } from '../data/settings.ts'
import {
  addPickIfRoom,
  carryPick,
  listPicks,
  listTasks,
  markPickDone,
  markTried,
  parkPick,
  updatePick,
  updateTask,
} from '../data/today.ts'
import type {
  DayKey,
  DayPick,
  FiveMinutes,
  PickRef,
  Task,
} from '../data/types.ts'
import { addDays } from '../engine/days.ts'
import {
  ideasToSuggest,
  type EngineInput,
  type Idea,
  type Preferences,
} from '../engine/ideas.ts'
import { pickSuggestions } from '../engine/suggestions.ts'
import { pickSurprise, rememberSurprise } from '../engine/surprise.ts'
import { preferencesFromAnswers } from '../interview/questions.ts'
import { LIBRARY, type LibraryIdea } from '../library/index.ts'
import { tasksDueOn } from '../tasks/due.ts'

/** After this many requests for other ideas in a day, Today says a rest day is fine too (FR-4.b). */
export const REFRESHES_BEFORE_REST_NOTE = 5

/** What became of today's surprise: still offered, on today's list, or set aside until tomorrow. */
export type SurpriseState = 'offered' | 'on-list' | 'set-aside'

export interface TodaySurprise {
  idea: Idea
  state: SurpriseState
  saved: boolean
}

/** A pick shown on Today, with the words of its idea or own thing. */
export interface TodayItem {
  pick: DayPick
  title: string
  /** An own thing may have none; then it cannot be shrunk (FR-4.c). */
  tinyStep: string | undefined
}

export interface TodayTimer {
  record: FiveMinutes
  /** The words of the idea or own thing the time is for. */
  title: string
}

export interface TodayView {
  /** The five minutes under way, from today or an earlier day (FR-6.b). */
  timer: TodayTimer | undefined
  /** Whether today's energy is set to low (FR-6.c). */
  lowEnergy: boolean
  /** Nothing when no idea can be suggested at all. */
  surprise: TodaySurprise | undefined
  /** Today's open and done picks, in the order they were added. */
  items: TodayItem[]
  suggestions: Idea[]
  /** Today's own tasks and routines that are not picked yet (FR-5). */
  ownDue: Task[]
  refreshes: number
}

/** What the interview tells the engine; with no answers, nothing is leaned or left out (FR-1, D-17). */
async function loadPreferences(): Promise<Preferences> {
  return preferencesFromAnswers(await getInterviewAnswers())
}

const SHOWN_ON_TODAY: ReadonlySet<DayPick['status']> = new Set(['open', 'done'])

function pickedIdeaId(pick: DayPick): string | undefined {
  return pick.ref.kind === 'idea' ? pick.ref.ideaId : undefined
}

function surpriseState(
  idea: Idea,
  picks: readonly DayPick[],
  skippedIds: ReadonlySet<string>,
): SurpriseState {
  const pick = picks.find((candidate) => pickedIdeaId(candidate) === idea.id)
  if (pick !== undefined) {
    return SHOWN_ON_TODAY.has(pick.status) ? 'on-list' : 'set-aside'
  }
  return skippedIds.has(idea.id) ? 'set-aside' : 'offered'
}

function pickedTaskId(pick: DayPick): number | undefined {
  return pick.ref.kind === 'task' ? pick.ref.taskId : undefined
}

/**
 * Everything Today shows for a day. The first time a day's surprise is chosen it is stored, so the day
 * keeps it (FR-3.a, D-17). Open picks of earlier days stay where they were and never pile up on today
 * (FR-4). Own things due that day are offered, and count toward the three once picked (FR-5, D-29).
 */
export async function loadToday(
  day: DayKey,
  library: readonly LibraryIdea[] = LIBRARY,
): Promise<TodayView> {
  const [
    edits,
    ownIdeas,
    states,
    log,
    picks,
    tasks,
    shown,
    refreshes,
    energy,
    record,
  ] = await Promise.all([
    listIdeaEdits(),
    listOwnIdeas(),
    listIdeaStates(),
    listIdeaLog(),
    listPicks(day),
    listTasks(),
    getSetting('surprisesShown'),
    getSetting('suggestionRefreshes'),
    getSetting('energyToday'),
    getSetting('fiveMinutes'),
  ])
  const energyToday = energy?.day === day ? energy.level : undefined
  const ideas = ideasToSuggest(library, edits, ownIdeas)
  const engineInput: EngineInput = {
    day,
    ideas,
    preferences: await loadPreferences(),
    hiddenIds: new Set(
      states.filter((state) => state.hidden).map((state) => state.ideaId),
    ),
    energyToday,
  }

  const surprise = pickSurprise({ ...engineInput, shown: shown ?? [] })
  const alreadyKept = shown?.some(
    (record) => record.day === day && record.ideaId === surprise?.id,
  )
  if (surprise !== undefined && alreadyKept !== true) {
    await setSetting(
      'surprisesShown',
      rememberSurprise(shown ?? [], day, surprise),
    )
  }

  const ideaById = new Map(ideas.map((idea) => [idea.id, idea]))
  const taskById = new Map(tasks.map((task) => [task.id, task]))
  // A picked own idea stays in view when it became a draft, or was deleted after it was done.
  const ownById = new Map(ownIdeas.map((own) => [own.id, own]))
  const sourceOf = (
    ref: PickRef,
  ): { title: string; tinyStep?: string | undefined } | undefined => {
    if (ref.kind === 'task') return taskById.get(ref.taskId)
    const own = ownById.get(ref.ideaId)
    if (own === undefined) return ideaById.get(ref.ideaId)
    const { title, tinyStep } = own
    return title === undefined
      ? undefined
      : { title, tinyStep: tinyStep || undefined }
  }
  const items = picks.flatMap((pick): TodayItem[] => {
    if (!SHOWN_ON_TODAY.has(pick.status)) return []
    const source = sourceOf(pick.ref)
    return source === undefined
      ? []
      : [{ pick, title: source.title, tinyStep: source.tinyStep }]
  })
  // Anything already picked today, whatever became of it, is not offered again that day.
  const pickedTaskIds = new Set(picks.map(pickedTaskId))
  const ownDue = tasksDueOn(tasks, day).filter(
    (task) => !pickedTaskIds.has(task.id),
  )
  const pickedIds = picks.flatMap((pick) => pickedIdeaId(pick) ?? [])
  const refresh = refreshes?.day === day ? refreshes.count : 0
  const suggestions = pickSuggestions({
    ...engineInput,
    refresh,
    excludeIds: new Set([...pickedIds, ...(surprise ? [surprise.id] : [])]),
  })

  const skippedIds = new Set(
    log
      .filter((entry) => entry.day === day && entry.kind === 'skipped')
      .map((entry) => entry.ideaId),
  )
  // Time for something since deleted is not shown.
  const timedIdea =
    record?.ref.kind === 'idea' ? ownById.get(record.ref.ideaId) : undefined
  const timed = record && !timedIdea?.removed ? sourceOf(record.ref) : undefined
  return {
    timer: record && timed && { record, title: timed.title },
    lowEnergy: energyToday === 'low',
    surprise: surprise && {
      idea: surprise,
      state: surpriseState(surprise, picks, skippedIds),
      saved: states.some(
        (state) => state.ideaId === surprise.id && state.saved,
      ),
    },
    items,
    suggestions,
    ownDue,
    refreshes: refresh,
  }
}

/** Puts an idea on today's list. Returns false, and changes nothing, when three are already open (FR-4.a). */
export async function addIdeaToDay(
  day: DayKey,
  ideaId: string,
): Promise<boolean> {
  const pick = await addPickIfRoom({ day, ref: { kind: 'idea', ideaId } })
  return pick !== undefined
}

/** Picks an own thing for a day, under the same limit of three (FR-4.a). */
export async function addTaskToDay(
  day: DayKey,
  taskId: number,
): Promise<boolean> {
  const pick = await addPickIfRoom({ day, ref: { kind: 'task', taskId } })
  return pick !== undefined
}

export function saveIdeaForLater(ideaId: string): Promise<void> {
  return setIdeaState(ideaId, { saved: true })
}

/** Sets today's surprise aside. It is noted for the history, never counted on screen (FR-3.d). */
export function skipSurprise(day: DayKey, ideaId: string): Promise<void> {
  return logIdea(ideaId, 'skipped', day)
}

export function showOtherSuggestions(
  day: DayKey,
  refreshes: number,
): Promise<void> {
  return setSetting('suggestionRefreshes', { day, count: refreshes + 1 })
}

/** Sets today's energy; low swaps the suggestions for lighter ones (FR-6.c). */
export function setLowEnergy(day: DayKey, low: boolean): Promise<void> {
  return setSetting('energyToday', { day, level: low ? 'low' : 'medium' })
}

/** Keeps the first step the owner wrote for an own thing that had none (FR-6.a). */
export function saveFirstStep(taskId: number, tinyStep: string): Promise<void> {
  return updateTask(taskId, { tinyStep })
}

/** Starts five minutes, in place of any already under way (FR-6.b). */
export function startFiveMinutes(day: DayKey, ref: PickRef): Promise<void> {
  const startedAt = new Date().toISOString()
  return setSetting('fiveMinutes', { day, startedAt, ref, keepGoing: false })
}

export function keepGoing(record: FiveMinutes): Promise<void> {
  return setSetting('fiveMinutes', { ...record, keepGoing: true })
}

/** Stopping counts as having tried (FR-6.b). */
export async function stopFiveMinutes(record: FiveMinutes): Promise<void> {
  await markTried(record.day, record.ref)
  await clearSetting('fiveMinutes')
}

/** Puts the timer away and records nothing, for a start that did not happen. */
export function dropFiveMinutes(): Promise<void> {
  return clearSetting('fiveMinutes')
}

export const pickActions = {
  done: (pick: DayPick) => markPickDone(pick.id),
  carry: (pick: DayPick) => carryPick(pick.id, addDays(pick.day, 1)),
  shrink: (pick: DayPick) => updatePick(pick.id, { shrunk: true }),
  letGo: (pick: DayPick) => updatePick(pick.id, { status: 'let-go' }),
  park: (pick: DayPick) => parkPick(pick.id),
} satisfies Record<string, (pick: DayPick) => Promise<void>>

export type PickAction = keyof typeof pickActions
