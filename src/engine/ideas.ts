import type {
  DayKey,
  Energy,
  IdeaEdit,
  IdeaFields,
  OwnIdea,
} from '../data/types.ts'
import type { AreaId, LibraryIdea } from '../library/index.ts'

/** A complete idea the engine can suggest: a built-in one with the owner's edits, or an own one. */
export interface Idea extends IdeaFields {
  id: string
}

/** What the interview tells the engine (FR-1). Every field may be empty: the interview can be skipped. */
export interface Preferences {
  /** Areas the owner is drawn to or wants to explore; they come up more often. */
  exploreAreas: readonly AreaId[]
  /** Areas never suggested (FR-1.d). */
  avoidAreas: readonly AreaId[]
  usualEnergy?: Energy
  /** Time usually free, in minutes. */
  freeMinutes?: number
}

export const NO_PREFERENCES: Preferences = { exploreAreas: [], avoidAreas: [] }

/** What every engine function is given. */
export interface EngineInput {
  day: DayKey
  ideas: readonly Idea[]
  preferences: Preferences
  hiddenIds: ReadonlySet<string>
  /** The energy the owner set for today, when they set one (FR-6.c). */
  energyToday?: Energy | undefined
}

function withEdit(idea: LibraryIdea, edit: IdeaEdit | undefined): Idea {
  if (edit === undefined) return idea
  return {
    id: idea.id,
    title: edit.title ?? idea.title,
    area: edit.area ?? idea.area,
    minutes: edit.minutes ?? idea.minutes,
    energy: edit.energy ?? idea.energy,
    tinyStep: edit.tinyStep ?? idea.tinyStep,
    // An empty one means the owner cleared it.
    door: (edit.door ?? idea.door) || undefined,
  }
}

function isFilled(text: string | undefined): text is string {
  return text !== undefined && text.trim() !== ''
}

/** An own idea counts only when it is not a draft and every field is filled in (FR-2.d). */
function ownToIdea(own: OwnIdea): Idea | undefined {
  const { id, draft, title, area, minutes, energy, tinyStep, door } = own
  if (own.removed || draft || !isFilled(title) || !isFilled(tinyStep))
    return undefined
  if (area === undefined || energy === undefined) return undefined
  if (minutes === undefined || minutes <= 0) return undefined
  return { id, title, area, minutes, energy, tinyStep, door }
}

/** The built-in ideas with the owner's edits applied, then the owner's own ideas, without drafts. */
export function ideasToSuggest(
  library: readonly LibraryIdea[],
  edits: readonly IdeaEdit[],
  ownIdeas: readonly OwnIdea[],
): Idea[] {
  const editById = new Map(edits.map((edit) => [edit.ideaId, edit]))
  const builtIn = library.map((idea) => withEdit(idea, editById.get(idea.id)))
  const own = ownIdeas.flatMap((idea) => ownToIdea(idea) ?? [])
  return [...builtIn, ...own]
}

/** The ideas that may be suggested at all: not hidden (FR-2.c) and not in an avoided area (FR-1.d). */
export function eligibleIdeas({
  ideas,
  preferences,
  hiddenIds,
}: Pick<EngineInput, 'ideas' | 'preferences' | 'hiddenIds'>): Idea[] {
  const avoided = new Set(preferences.avoidAreas)
  return ideas.filter(
    (idea) => !hiddenIds.has(idea.id) && !avoided.has(idea.area),
  )
}
