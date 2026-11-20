import { describe, expect, it } from 'vitest'
import { LIBRARY } from '../library/index.ts'
import { ideasToSuggest, NO_PREFERENCES } from './ideas.ts'
import { rankIdeas, seededUnit } from './rank.ts'

const ALL_IDEAS = ideasToSuggest(LIBRARY, [], [])

describe('the seeded order of ideas', () => {
  it('gives the same number for the same text, always between 0 and 1', () => {
    expect(seededUnit('2026-11-20|body-001')).toBe(
      seededUnit('2026-11-20|body-001'),
    )
    for (const idea of ALL_IDEAS) {
      const value = seededUnit(`2026-11-20|${idea.id}`)
      expect(value).toBeGreaterThan(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('orders differently for different seeds', () => {
    const first = rankIdeas(ALL_IDEAS, 'a', NO_PREFERENCES).map((i) => i.id)
    const second = rankIdeas(ALL_IDEAS, 'b', NO_PREFERENCES).map((i) => i.id)

    expect(first).not.toEqual(second)
  })

  it('keeps the order of the others when one idea is left out', () => {
    const ranked = rankIdeas(ALL_IDEAS, 'seed', NO_PREFERENCES)
    const leftOut = ranked[5]?.id

    const without = rankIdeas(
      ALL_IDEAS.filter((idea) => idea.id !== leftOut),
      'seed',
      NO_PREFERENCES,
    )

    expect(without).toEqual(ranked.filter((idea) => idea.id !== leftOut))
  })
})
