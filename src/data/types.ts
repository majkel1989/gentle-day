import type { SurpriseRecord } from '../engine/surprise.ts'
import type { AreaId } from '../library/areas.ts'

/** A calendar day as `YYYY-MM-DD` in the device's own time zone (FR-3.a). */
export type DayKey = string

export type Energy = 'low' | 'medium' | 'high'

/** A language the app can be read in (FR-11). */
export type LanguageCode = 'en' | 'pl'

/** Settings kept by key. A new key needs no migration: add it here. */
export interface SettingsValues {
  /** When the last backup file was exported, as an ISO timestamp (FR-10.e). */
  lastBackupAt: string
  /** When the backup hint was last shown, as an ISO timestamp (FR-10.e). */
  backupHintShownAt: string
  /** The energy the owner chose for one day (FR-6.c). */
  energyToday: { day: DayKey; level: Energy }
  /** The surprises shown in the last 30 days, so a day keeps its surprise (FR-3.a, D-17). */
  surprisesShown: SurpriseRecord[]
  /** How many times the owner asked for other suggestions on one day (FR-4.b). */
  suggestionRefreshes: { day: DayKey; count: number }
  /** How the offered interview ended; until then it is offered when the app opens at Today (FR-1.a, D-21). */
  interviewOffer: 'finished' | 'skipped'
  /** The five minutes under way, until they are stopped or put away (FR-6.b). */
  fiveMinutes: FiveMinutes
  /** The language the owner chose; until then the device's language decides (FR-11.a, D-36). */
  language: LanguageCode
}

/**
 * A "just five minutes" start. It keeps the moment it began, not a running count, so the time is right
 * after the phone slept or the app was closed (FR-6.b).
 */
export interface FiveMinutes {
  /** The day it was started, which is the day the try counts for. */
  day: DayKey
  /** An ISO timestamp. */
  startedAt: string
  ref: PickRef
  /** True once the owner chose to carry on after the five minutes. */
  keepGoing: boolean
}

/** A stored setting: each key is paired with the value type it holds. */
export type SettingRow = {
  [K in keyof SettingsValues]: { key: K; value: SettingsValues[K] }
}[keyof SettingsValues]

/** The answer to one interview question; no values means it was skipped (FR-1). */
export interface InterviewAnswer {
  questionId: string
  values: string[]
}

export type PickRef =
  { kind: 'idea'; ideaId: string } | { kind: 'task'; taskId: number }

export type PickStatus = 'open' | 'done' | 'carried' | 'let-go'

/** One small thing the owner chose for a day (FR-4). */
export interface DayPick {
  id: number
  day: DayKey
  ref: PickRef
  status: PickStatus
  /** How many times it moved to the next day (FR-4.d). */
  carriedCount: number
  /** True once it was shrunk to its tiny first step (FR-4.c). */
  shrunk: boolean
}

export type TaskSchedule =
  | { kind: 'once'; day: DayKey }
  /** Weekdays as `Date.getDay()` gives them: 0 is Sunday. */
  | { kind: 'routine'; weekdays: number[] }

/** An own one-off task or small routine (FR-5). */
export interface Task {
  id: number
  title: string
  tinyStep?: string
  schedule: TaskSchedule
  paused: boolean
}

/** What the owner did with an idea that lasts: saved for later, or hidden for good (FR-2). */
export interface IdeaState {
  ideaId: string
  saved: boolean
  hidden: boolean
}

export type IdeaLogKind = 'tried' | 'skipped'

/** Each time an idea was tried or skipped; the picture and the history are drawn from it. */
export interface IdeaLogEntry {
  id: number
  ideaId: string
  kind: IdeaLogKind
  day: DayKey
}

/** The fields of an idea (FR-2.a). */
export interface IdeaFields {
  title: string
  area: AreaId
  minutes: number
  energy: Energy
  tinyStep: string
  /** What it could lead to. */
  door?: string
}

/** The owner's changes to a built-in idea, kept apart so a library update keeps them (FR-2.e). */
export type IdeaEdit = { ideaId: string } & Partial<IdeaFields>

/** An idea the owner wrote. A draft is half filled in and is never suggested (FR-2.d). */
export type OwnIdea = {
  id: string
  draft: boolean
  /** Deleted after it was tried: kept for the history and the sky, shown nowhere else (FR-7.b). */
  removed?: boolean
} & Partial<IdeaFields>

export interface Reflection {
  day: DayKey
  questionId: string
  text: string
}

export interface OpenedDay {
  day: DayKey
}
