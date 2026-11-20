import type { DayKey } from '../data/types.ts'
import type { AreaId } from '../library/index.ts'
import { daysBetween } from './days.ts'
import type { EngineInput, Idea } from './ideas.ts'
import { eligibleIdeas } from './ideas.ts'
import { rankIdeas } from './rank.ts'

/** A surprise is not offered again within this many days while other ideas are left (FR-3.b). */
export const NO_REPEAT_DAYS = 30
/**
 * A new surprise avoids the areas of the two before it in the last week, so any three surprises in a
 * row come from three areas and any 7 days hold at least 3 areas (FR-3.c).
 */
const AREAS_TO_REST = 2
const WEEK_DAYS = 7

/** One day's surprise, as the app keeps it. The area is kept as shown, so later edits do not change it. */
export interface SurpriseRecord {
  day: DayKey
  ideaId: string
  area: AreaId
}

export interface SurpriseInput extends EngineInput {
  /** The surprises shown on earlier days, and today's if it was already shown. */
  shown: readonly SurpriseRecord[]
}

/** The ideas shown longest ago: all those not shown in the last 30 days, or else the oldest ones. */
function leastRecentlyShown(
  ideas: readonly Idea[],
  shown: readonly SurpriseRecord[],
  day: DayKey,
): Idea[] {
  const gapById = new Map<string, number>()
  for (const record of shown) {
    // Absolute, because a clock set back puts later days in the record.
    const gap = Math.abs(daysBetween(record.day, day))
    gapById.set(record.ideaId, Math.min(gap, gapById.get(record.ideaId) ?? gap))
  }
  const gapOf = (idea: Idea) => gapById.get(idea.id) ?? Infinity
  const unseen = ideas.filter((idea) => gapOf(idea) >= NO_REPEAT_DAYS)
  if (unseen.length > 0) return unseen
  const longest = Math.max(...ideas.map(gapOf))
  return ideas.filter((idea) => gapOf(idea) === longest)
}

function restingAreas(
  shown: readonly SurpriseRecord[],
  day: DayKey,
): Set<AreaId> {
  const lastWeek = shown.filter((record) => {
    const gap = daysBetween(record.day, day)
    return gap > 0 && gap < WEEK_DAYS
  })
  const latest = lastWeek
    .sort((a, b) => b.day.localeCompare(a.day))
    .slice(0, AREAS_TO_REST)
  return new Set(latest.map((record) => record.area))
}

/**
 * Today's surprise (FR-3). Once shown, a day keeps its surprise, so it stays the same all day even if
 * the clock moves or the ideas change, unless it was hidden or its area avoided since. A new one is
 * seeded by the date and honours hidden ideas, drafts and the avoid list (FR-3.b, FR-1.d), the 30-day
 * rule (FR-3.b) and area variety (FR-3.c). Today's energy changes only the suggestions (FR-6.c). Returns
 * nothing when no idea is eligible.
 */
export function pickSurprise(input: SurpriseInput): Idea | undefined {
  const { day, shown, preferences } = input
  const eligible = eligibleIdeas(input)
  if (eligible.length === 0) return undefined

  const kept = shown.find((record) => record.day === day)
  const keptIdea = eligible.find((idea) => idea.id === kept?.ideaId)
  if (keptIdea !== undefined) return keptIdea

  const others = shown.filter((record) => record.day !== day)
  const pool = leastRecentlyShown(eligible, others, day)
  const resting = restingAreas(others, day)
  const varied = pool.filter((idea) => !resting.has(idea.area))
  const candidates = varied.length > 0 ? varied : pool
  return rankIdeas(candidates, `${day}|surprise`, preferences).at(0)
}

/** The record with `idea` as the surprise of `day`, forgetting what no longer matters. */
export function rememberSurprise(
  shown: readonly SurpriseRecord[],
  day: DayKey,
  idea: Pick<Idea, 'id' | 'area'>,
): SurpriseRecord[] {
  const kept = shown.filter(
    (record) =>
      record.day !== day && daysBetween(record.day, day) < NO_REPEAT_DAYS,
  )
  return [...kept, { day, ideaId: idea.id, area: idea.area }]
}
