import Dexie, { type EntityTable } from 'dexie'
import { applySchema, SCHEMA_VERSIONS, type SchemaVersion } from './schema.ts'
import type {
  DayPick,
  IdeaEdit,
  IdeaLogEntry,
  IdeaState,
  InterviewAnswer,
  OpenedDay,
  OwnIdea,
  Reflection,
  SettingRow,
  Task,
} from './types.ts'

const DB_NAME = 'gentle-day'

/** The owner's data. It lives in this browser's IndexedDB and nowhere else (D-4, NFR-2). */
export class GentleDayDb extends Dexie {
  // `declare` keeps these as types only; Dexie creates the tables when the schema is applied.
  declare settings: EntityTable<SettingRow, 'key'>
  declare interviewAnswers: EntityTable<InterviewAnswer, 'questionId'>
  declare picks: EntityTable<DayPick, 'id'>
  declare tasks: EntityTable<Task, 'id'>
  declare ideaStates: EntityTable<IdeaState, 'ideaId'>
  declare ideaLog: EntityTable<IdeaLogEntry, 'id'>
  declare ideaEdits: EntityTable<IdeaEdit, 'ideaId'>
  declare ownIdeas: EntityTable<OwnIdea, 'id'>
  declare reflections: EntityTable<Reflection, 'day'>
  declare openedDays: EntityTable<OpenedDay, 'day'>

  constructor(
    name: string = DB_NAME,
    versions: readonly SchemaVersion[] = SCHEMA_VERSIONS,
  ) {
    super(name)
    applySchema(this, versions)
  }
}

export const db = new GentleDayDb()
