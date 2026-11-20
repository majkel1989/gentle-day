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

/** Adds the changed fields to any earlier edit of the same built-in idea (FR-2.e). */
export async function saveIdeaEdit(
  ideaId: string,
  changes: Partial<IdeaFields>,
): Promise<void> {
  await db.transaction('rw', db.ideaEdits, async () => {
    const current = await db.ideaEdits.get(ideaId)
    await db.ideaEdits.put({ ...current, ...changes, ideaId })
  })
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

export function removeOwnIdea(id: string): Promise<void> {
  return db.ownIdeas.delete(id)
}
