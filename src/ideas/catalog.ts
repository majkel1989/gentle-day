import { listIdeaEdits, listIdeaStates, listOwnIdeas } from '../data/ideas.ts'
import type { Energy, IdeaFields } from '../data/types.ts'
import { ideasToSuggest } from '../engine/ideas.ts'
import type { AreaId, LibraryIdea } from '../library/index.ts'

export const ENERGIES: readonly (readonly [Energy, string])[] = [
  ['low', 'Low'],
  ['medium', 'Medium'],
  ['high', 'High'],
]

/** One idea as the Ideas place lists it: built in or own, with what the owner did with it. */
export interface IdeaEntry {
  id: string
  fields: Partial<IdeaFields>
  own: boolean
  /** An own idea that is not fully filled in, so it is never suggested (FR-2.d). */
  draft: boolean
  /** A built-in idea the owner changed. */
  edited: boolean
  saved: boolean
  hidden: boolean
}

export interface IdeaFilters {
  show: 'all' | 'saved' | 'own' | 'hidden'
  area: AreaId | ''
  energy: Energy | ''
  /** The longest time wanted, in minutes; 0 for any. */
  minutes: number
}

export const NO_FILTERS: IdeaFilters = {
  show: 'all',
  area: '',
  energy: '',
  minutes: 0,
}

/** The owner's own ideas by name, then the library with the owner's edits, in its own order. */
export async function loadIdeas(
  library: readonly LibraryIdea[],
): Promise<IdeaEntry[]> {
  const [edits, ownIdeas, states] = await Promise.all([
    listIdeaEdits(),
    listOwnIdeas(),
    listIdeaStates(),
  ])
  const stateById = new Map(states.map((state) => [state.ideaId, state]))
  const editedIds = new Set(edits.map((edit) => edit.ideaId))
  const marks = (id: string) => ({
    saved: stateById.get(id)?.saved ?? false,
    hidden: stateById.get(id)?.hidden ?? false,
  })

  const own = ownIdeas
    .filter((idea) => !idea.removed)
    .sort((a, b) => (a.title ?? '').localeCompare(b.title ?? ''))
    .map((idea): IdeaEntry => ({
      id: idea.id,
      fields: idea,
      own: true,
      draft: idea.draft,
      edited: false,
      ...marks(idea.id),
    }))
  const builtIn = ideasToSuggest(library, edits, []).map((idea): IdeaEntry => ({
    id: idea.id,
    fields: idea,
    own: false,
    draft: false,
    edited: editedIds.has(idea.id),
    ...marks(idea.id),
  }))
  return [...own, ...builtIn]
}

/** A hidden idea is listed only when hidden ones are asked for (FR-2.b, FR-2.c). */
export function filterIdeas(
  entries: readonly IdeaEntry[],
  { show, area, energy, minutes }: IdeaFilters,
): IdeaEntry[] {
  return entries.filter((entry) => {
    const { fields } = entry
    if (entry.hidden !== (show === 'hidden')) return false
    if (show === 'saved' && !entry.saved) return false
    if (show === 'own' && !entry.own) return false
    if (area !== '' && fields.area !== area) return false
    if (energy !== '' && fields.energy !== energy) return false
    return (
      minutes === 0 ||
      (fields.minutes !== undefined && fields.minutes <= minutes)
    )
  })
}
