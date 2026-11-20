import type { Energy } from '../data/types.ts'
import type { Idea, Preferences } from './ideas.ts'

/** How much more often an idea comes up from an area the owner wants to explore (FR-1). */
const EXPLORE_WEIGHT = 3
/** How much less often an idea comes up that asks for more energy or time than the owner usually has. */
const STRETCH_WEIGHT = 0.4
const ENERGY_LEVEL: Record<Energy, number> = { low: 0, medium: 1, high: 2 }

/** A number between 0 and 1 that depends only on the text: the same text always gives the same number. */
export function seededUnit(text: string): number {
  // FNV-1a, then the MurmurHash3 finaliser, so that nearby texts such as consecutive days land far apart.
  let hash = 0x811c9dc5
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x85ebca6b)
  hash ^= hash >>> 13
  hash = Math.imul(hash, 0xc2b2ae35)
  hash ^= hash >>> 16
  return ((hash >>> 0) + 0.5) / 2 ** 32
}

function weight(idea: Idea, preferences: Preferences): number {
  const { exploreAreas, usualEnergy, freeMinutes } = preferences
  let result = 1
  if (exploreAreas.includes(idea.area)) result *= EXPLORE_WEIGHT
  if (
    usualEnergy !== undefined &&
    ENERGY_LEVEL[idea.energy] > ENERGY_LEVEL[usualEnergy]
  ) {
    result *= STRETCH_WEIGHT
  }
  if (freeMinutes !== undefined && idea.minutes > freeMinutes) {
    result *= STRETCH_WEIGHT
  }
  return result
}

/**
 * The ideas in a fixed order for one seed, best first. Each idea draws a seeded number that its weight
 * bends (weighted sampling after Efraimidis and Spirakis), so ideas that fit the interview come first
 * more often while every idea keeps a chance. Leaving an idea out never reorders the others, so hiding
 * or adding one idea does not reshuffle a day.
 */
export function rankIdeas(
  ideas: readonly Idea[],
  seed: string,
  preferences: Preferences,
): Idea[] {
  return ideas
    .map((idea) => ({
      idea,
      key: seededUnit(`${seed}|${idea.id}`) ** (1 / weight(idea, preferences)),
    }))
    .sort((a, b) => b.key - a.key || a.idea.id.localeCompare(b.idea.id))
    .map(({ idea }) => idea)
}
