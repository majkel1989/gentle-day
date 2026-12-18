import { db } from './db.ts'
import type {
  DayKey,
  IdeaEdit,
  IdeaFields,
  IdeaLogEntry,
  IdeaLogKind,
  IdeaState,
  OwnIdea,
} from './types.ts'

export function listIdeaStates(): Promise<IdeaState[]> {
  return db.ideaStates.toArray()
}

/** Changes only the flags given; the others keep their value (a hidden idea stays hidden). */
export async function setIdeaState(
  ideaId: string,
  changes: Partial<Pick<IdeaState, 'saved' | 'hidden'>>,
): Promise<void> {
  await db.transaction('rw', db.ideaStates, async () => {
    const current = (await db.ideaStates.get(ideaId)) ?? {
      ideaId,
      saved: false,
      hidden: false,
    }
    await db.ideaStates.put({ ...current, ...changes })
  })
}

export async function logIdea(
  ideaId: string,
  kind: IdeaLogKind,
  day: DayKey,
): Promise<void> {
  await db.ideaLog.add({ ideaId, kind, day })
}

/** Oldest first, in the order things happened. */
export function listIdeaLog(): Promise<IdeaLogEntry[]> {
  return db.ideaLog.orderBy('id').toArray()
}

export function listIdeaEdits(): Promise<IdeaEdit[]> {
  return db.ideaEdits.toArray()
}

/** Sets everything that differs from a built-in idea, kept apart from the library (FR-2.e). */
export async function replaceIdeaEdit(
  ideaId: string,
  changes: Partial<IdeaFields>,
): Promise<void> {
  if (Object.keys(changes).length === 0) await db.ideaEdits.delete(ideaId)
  else await db.ideaEdits.put({ ...changes, ideaId })
}

/** Brings back the built-in version of an idea. */
export function resetIdeaEdit(ideaId: string): Promise<void> {
  return db.ideaEdits.delete(ideaId)
}

export function listOwnIdeas(): Promise<OwnIdea[]> {
  return db.ownIdeas.toArray()
}

function isComplete(fields: Partial<IdeaFields>): boolean {
  const { title, area, tinyStep, minutes, energy } = fields
  return (
    [title, area, tinyStep].every((text) => (text ?? '').trim() !== '') &&
    minutes !== undefined &&
    minutes > 0 &&
    energy !== undefined
  )
}

/**
 * Saves an own idea exactly as given: a new one when `id` is left out, otherwise it replaces that
 * idea. One that is not fully filled in is kept as a draft and is never suggested (FR-2.d).
 */
export async function saveOwnIdea(
  fields: Partial<IdeaFields>,
  id: string = `own:${crypto.randomUUID()}`,
): Promise<OwnIdea> {
  const idea: OwnIdea = { ...fields, id, draft: !isComplete(fields) }
  await db.ownIdeas.put(idea)
  return idea
}

/**
 * Deletes an own idea and takes it off any day where it is still open, so no unseen place stays (D-27).
 * One that was tried keeps its row, marked as removed, because its star is never taken away (FR-7.b).
 */
export async function removeOwnIdea(id: string): Promise<void> {
  await db.transaction('rw', db.ownIdeas, db.ideaLog, db.picks, async () => {
    await db.picks
      .filter(
        (pick) =>
          pick.status === 'open' &&
          pick.ref.kind === 'idea' &&
          pick.ref.ideaId === id,
      )
      .modify({ status: 'let-go' })
    const tried = await db.ideaLog
      .where('ideaId')
      .equals(id)
      .filter((entry) => entry.kind === 'tried')
      .count()
    if (tried > 0) await db.ownIdeas.update(id, { removed: true })
    else await db.ownIdeas.delete(id)
  })
}
