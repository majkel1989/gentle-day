import type { EngineInput, Idea } from './ideas.ts'
import { eligibleIdeas } from './ideas.ts'
import { rankIdeas } from './rank.ts'

export const SUGGESTIONS_PER_SET = 3

export interface SuggestionInput extends EngineInput {
  /** How many times the owner asked for other suggestions today (FR-4.b). */
  refresh: number
  /** Ideas not to suggest: today's surprise and what was already picked. */
  excludeIds: ReadonlySet<string>
}

/** Reorders the ranked ideas so that each set of three comes from different areas where it can. */
function spreadAreas(ranked: readonly Idea[]): Idea[] {
  const remaining = [...ranked]
  const ordered: Idea[] = []
  while (remaining.length > 0) {
    const setStart = ordered.length - (ordered.length % SUGGESTIONS_PER_SET)
    const areasInSet = new Set(ordered.slice(setStart).map((idea) => idea.area))
    const next = remaining.findIndex((idea) => !areasInSet.has(idea.area))
    ordered.push(...remaining.splice(Math.max(next, 0), 1))
  }
  return ordered
}

/**
 * The set for this refresh, read from the day's order and starting over at the end. Excluded ideas are
 * stepped over, so picking one suggestion leaves the other two in place, and a gap is filled from a new
 * area where one is left.
 */
function takeSet(
  ordered: readonly Idea[],
  refresh: number,
  excludeIds: ReadonlySet<string>,
): Idea[] {
  const start = (refresh * SUGGESTIONS_PER_SET) % Math.max(ordered.length, 1)
  const lap = [...ordered.slice(start), ...ordered.slice(0, start)].filter(
    (idea) => !excludeIds.has(idea.id),
  )
  const set: Idea[] = []
  for (const idea of lap) {
    if (set.length === SUGGESTIONS_PER_SET) break
    if (set.every((other) => other.area !== idea.area)) set.push(idea)
  }
  for (const idea of lap) {
    if (set.length === SUGGESTIONS_PER_SET) break
    if (!set.includes(idea)) set.push(idea)
  }
  return set
}

/**
 * On a low-energy day each suggestion is replaced by a low-energy idea of the same area, or of another
 * area when its own has none left; with no low-energy idea at all it stays (FR-6.c).
 */
function swapToLowEnergy(
  set: readonly Idea[],
  ranked: readonly Idea[],
  excludeIds: ReadonlySet<string>,
): Idea[] {
  const used = new Set(set.map((idea) => idea.id))
  return set.map((idea) => {
    if (idea.energy === 'low') return idea
    const candidates = ranked.filter(
      (other) =>
        other.energy === 'low' &&
        !used.has(other.id) &&
        !excludeIds.has(other.id),
    )
    const swap =
      candidates.find((other) => other.area === idea.area) ?? candidates.at(0)
    if (swap === undefined) return idea
    used.add(swap.id)
    return swap
  })
}

/**
 * A set of up to three suggestions for the day and refresh, seeded by the date so that the same request
 * gives the same set. They honour hidden ideas, drafts and the avoid list (FR-3.b, FR-1.d), lean
 * towards the interview's answers (FR-1), and turn low-energy when today's energy is low (FR-6.c).
 */
export function pickSuggestions(input: SuggestionInput): Idea[] {
  const { day, preferences, refresh, excludeIds, energyToday } = input
  const ranked = rankIdeas(
    eligibleIdeas(input),
    `${day}|suggestions`,
    preferences,
  )
  const set = takeSet(spreadAreas(ranked), refresh, excludeIds)
  return energyToday === 'low' ? swapToLowEnergy(set, ranked, excludeIds) : set
}
