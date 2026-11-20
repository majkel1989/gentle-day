import { describe, expect, it } from 'vitest'
import { LIBRARY } from '../library/index.ts'
import { addDays } from './days.ts'
import type { Idea, Preferences } from './ideas.ts'
import { ideasToSuggest, NO_PREFERENCES } from './ideas.ts'
import type { SuggestionInput } from './suggestions.ts'
import { pickSuggestions, SUGGESTIONS_PER_SET } from './suggestions.ts'

const DAY = '2026-11-20'
const ALL_IDEAS = ideasToSuggest(LIBRARY, [], [])

function input(changes: Partial<SuggestionInput> = {}): SuggestionInput {
  return {
    day: DAY,
    ideas: ALL_IDEAS,
    preferences: NO_PREFERENCES,
    hiddenIds: new Set(),
    refresh: 0,
    excludeIds: new Set(),
    ...changes,
  }
}

function ids(ideas: readonly Idea[]): string[] {
  return ideas.map((idea) => idea.id)
}

function areas(ideas: readonly Idea[]): Set<string> {
  return new Set(ideas.map((idea) => idea.area))
}

describe('suggestions', () => {
  it(`offers a set of ${String(SUGGESTIONS_PER_SET)} ideas from different areas`, () => {
    const set = pickSuggestions(input())

    expect(set).toHaveLength(SUGGESTIONS_PER_SET)
    expect(areas(set).size).toBe(SUGGESTIONS_PER_SET)
  })

  it('offers the same set when asked again on the same day with the same refresh', () => {
    expect(ids(pickSuggestions(input()))).toEqual(ids(pickSuggestions(input())))
  })

  it('offers other ideas on each refresh, each set from different areas', () => {
    const seen = new Set<string>()
    for (let refresh = 0; refresh < 10; refresh++) {
      const set = pickSuggestions(input({ refresh }))
      expect(areas(set).size, `refresh ${String(refresh)}`).toBe(3)
      for (const id of ids(set)) {
        expect(seen.has(id), `${id} on refresh ${String(refresh)}`).toBe(false)
        seen.add(id)
      }
    }
  })

  it('keeps offering sets after every eligible idea was shown', () => {
    const refreshes = Math.ceil(ALL_IDEAS.length / SUGGESTIONS_PER_SET) + 5

    expect(pickSuggestions(input({ refresh: refreshes }))).toHaveLength(3)
  })

  it('offers a different set on another day', () => {
    expect(ids(pickSuggestions(input()))).not.toEqual(
      ids(pickSuggestions(input({ day: addDays(DAY, 1) }))),
    )
  })

  it("never offers today's surprise or what was already picked, and the others stay in place", () => {
    const before = ids(pickSuggestions(input()))
    const picked = before.at(0)
    const rest = before.slice(1)
    if (picked === undefined) throw new Error('no suggestions')

    const after = ids(pickSuggestions(input({ excludeIds: new Set([picked]) })))

    expect(after).not.toContain(picked)
    expect(after).toHaveLength(3)
    expect(after.slice(0, 2)).toEqual(rest)
  })

  it("keeps each set from different areas when today's surprise is left out", () => {
    for (let offset = 0; offset < 60; offset++) {
      const day = addDays(DAY, offset)
      for (let refresh = 0; refresh < 6; refresh++) {
        const usual = pickSuggestions(input({ day, refresh }))
        for (const surprise of usual) {
          const set = pickSuggestions(
            input({ day, refresh, excludeIds: new Set([surprise.id]) }),
          )
          expect(areas(set).size, `${day} refresh ${String(refresh)}`).toBe(3)
        }
      }
    }
  })

  it('offers what there is when fewer ideas than a set are eligible, and nothing when none are', () => {
    const two = ALL_IDEAS.filter((idea) =>
      ['body-001', 'mind-001'].includes(idea.id),
    )

    expect(ids(pickSuggestions(input({ ideas: two })))).toHaveLength(2)
    expect(pickSuggestions(input({ ideas: [] }))).toEqual([])
  })

  it('FR-3.b never suggests a hidden idea or a draft', () => {
    const hiddenIds = new Set(
      LIBRARY.filter((_, index) => index % 2 === 0).map((idea) => idea.id),
    )
    const ideas = ideasToSuggest(
      LIBRARY,
      [],
      [{ id: 'own:draft', draft: true, title: 'Half an idea' }],
    )

    for (let refresh = 0; refresh < 40; refresh++) {
      for (const id of ids(
        pickSuggestions(input({ ideas, hiddenIds, refresh })),
      )) {
        expect(hiddenIds.has(id), id).toBe(false)
        expect(id).not.toBe('own:draft')
      }
    }
  })

  it('FR-1.d never suggests an idea from an area marked "avoid", on any day or refresh, also on a low-energy day', () => {
    const preferences: Preferences = {
      ...NO_PREFERENCES,
      avoidAreas: ['mind', 'nature', 'career'],
    }

    for (let offset = 0; offset < 60; offset++) {
      for (let refresh = 0; refresh < 6; refresh++) {
        for (const energyToday of [undefined, 'low'] as const) {
          const set = pickSuggestions(
            input({
              day: addDays(DAY, offset),
              preferences,
              refresh,
              energyToday,
            }),
          )
          expect(set.length).toBeGreaterThan(0)
          for (const idea of set) {
            expect(preferences.avoidAreas, idea.id).not.toContain(idea.area)
          }
        }
      }
    }
  })

  it('FR-6.c on a low-energy day offers only low-energy ideas, each from the area it replaces', () => {
    for (let offset = 0; offset < 30; offset++) {
      const day = addDays(DAY, offset)
      const usual = pickSuggestions(input({ day }))
      const low = pickSuggestions(input({ day, energyToday: 'low' }))

      expect(low).toHaveLength(usual.length)
      expect(new Set(ids(low)).size).toBe(low.length)
      low.forEach((idea, index) => {
        expect(idea.energy, idea.id).toBe('low')
        expect(idea.area, idea.id).toBe(usual[index]?.area)
      })
    }
  })

  it('FR-6.c keeps a suggestion that is already low-energy', () => {
    const usual = pickSuggestions(input())
    const low = pickSuggestions(input({ energyToday: 'low' }))

    usual.forEach((idea, index) => {
      if (idea.energy === 'low') expect(low[index]?.id).toBe(idea.id)
    })
  })

  it('FR-6.c uses a low-energy idea of another area when its own area has none left', () => {
    const usual = pickSuggestions(input())
    const swapped = usual.find((idea) => idea.energy !== 'low')
    if (swapped === undefined) throw new Error('expected a medium or high idea')
    const hiddenIds = new Set(
      LIBRARY.filter(
        (idea) => idea.area === swapped.area && idea.energy === 'low',
      ).map((idea) => idea.id),
    )

    const low = pickSuggestions(input({ hiddenIds, energyToday: 'low' }))

    expect(low).toHaveLength(3)
    for (const idea of low) expect(idea.energy, idea.id).toBe('low')
    expect(new Set(ids(low)).size).toBe(3)
  })

  it('FR-6.c keeps the usual suggestion when no low-energy idea is left at all', () => {
    const notLow = ALL_IDEAS.filter((idea) => idea.energy !== 'low')

    const set = pickSuggestions(input({ ideas: notLow, energyToday: 'low' }))

    expect(ids(set)).toEqual(ids(pickSuggestions(input({ ideas: notLow }))))
  })

  it('FR-1 leans towards ideas that fit the usual energy and free time', () => {
    const preferences: Preferences = {
      ...NO_PREFERENCES,
      usualEnergy: 'low',
      freeMinutes: 15,
    }
    let fitting = 0
    let total = 0
    for (let offset = 0; offset < 60; offset++) {
      for (const idea of pickSuggestions(
        input({ day: addDays(DAY, offset), preferences }),
      )) {
        total++
        if (idea.energy === 'low' && idea.minutes <= 15) fitting++
      }
    }
    const shareInLibrary =
      ALL_IDEAS.filter((idea) => idea.energy === 'low' && idea.minutes <= 15)
        .length / ALL_IDEAS.length

    expect(fitting / total).toBeGreaterThan(shareInLibrary * 1.5)
  })
})
