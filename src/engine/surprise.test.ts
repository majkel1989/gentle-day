import { describe, expect, it } from 'vitest'
import type { OwnIdea } from '../data/types.ts'
import { LIBRARY } from '../library/index.ts'
import { addDays, daysBetween } from './days.ts'
import type { Idea, Preferences } from './ideas.ts'
import { ideasToSuggest, NO_PREFERENCES } from './ideas.ts'
import type { SurpriseInput, SurpriseRecord } from './surprise.ts'
import { NO_REPEAT_DAYS, pickSurprise, rememberSurprise } from './surprise.ts'

const START = '2026-11-20'
const ALL_IDEAS = ideasToSuggest(LIBRARY, [], [])

type Setup = Omit<SurpriseInput, 'day' | 'shown'>

function setup(changes: Partial<Setup> = {}): Setup {
  return {
    ideas: ALL_IDEAS,
    preferences: NO_PREFERENCES,
    hiddenIds: new Set(),
    ...changes,
  }
}

/** Opens the app every `step` days for `days` days, keeping the surprise record as the app will. */
function simulate(input: Setup, days: number, step = 1): SurpriseRecord[] {
  let shown: SurpriseRecord[] = []
  const offered: SurpriseRecord[] = []
  for (let offset = 0; offset < days; offset += step) {
    const day = addDays(START, offset)
    const idea = pickSurprise({ ...input, day, shown })
    if (idea === undefined) continue
    shown = rememberSurprise(shown, day, idea)
    offered.push({ day, ideaId: idea.id, area: idea.area })
  }
  return offered
}

function mustPick(input: SurpriseInput): Idea {
  const idea = pickSurprise(input)
  if (idea === undefined) throw new Error(`no surprise on ${input.day}`)
  return idea
}

function smallestRepeatGap(offered: SurpriseRecord[]): number {
  let smallest = Infinity
  const lastDay = new Map<string, string>()
  for (const { day, ideaId } of offered) {
    const previous = lastDay.get(ideaId)
    if (previous !== undefined) {
      smallest = Math.min(smallest, daysBetween(previous, day))
    }
    lastDay.set(ideaId, day)
  }
  return smallest
}

/** For every full 7-day window: the number of surprises shown in it and the number of their areas. */
function weeks(
  offered: SurpriseRecord[],
  days: number,
): { shown: number; areas: number }[] {
  const result = []
  for (let offset = 0; offset + 7 <= days; offset++) {
    const first = addDays(START, offset)
    const inWeek = offered.filter((record) => {
      const gap = daysBetween(first, record.day)
      return gap >= 0 && gap < 7
    })
    result.push({
      shown: inWeek.length,
      areas: new Set(inWeek.map((record) => record.area)).size,
    })
  }
  return result
}

describe('the daily surprise', () => {
  it('FR-3.a is the same every time it is asked for on one day', () => {
    const input = { ...setup(), day: START, shown: [] }

    expect(mustPick(input).id).toBe(mustPick(input).id)
  })

  it('FR-3.a stays the same all day once shown, even when the interview or the ideas change', () => {
    const first = mustPick({ ...setup(), day: START, shown: [] })
    const shown = rememberSurprise([], START, first)
    const ownIdea: OwnIdea = {
      id: 'own:new',
      draft: false,
      title: 'Paint a pebble',
      area: 'creativity',
      minutes: 10,
      energy: 'low',
      tinyStep: 'Find one smooth pebble',
    }

    const later = mustPick({
      ...setup({
        ideas: ideasToSuggest(LIBRARY, [], [ownIdea]),
        preferences: { ...NO_PREFERENCES, exploreAreas: ['creativity'] },
      }),
      day: START,
      shown,
    })

    expect(later.id).toBe(first.id)
  })

  it('FR-3.a keeps the surprise already shown today, even one the engine would not choose now', () => {
    const fresh = mustPick({ ...setup(), day: START, shown: [] })
    const shownEarlier = ALL_IDEAS.find((idea) => idea.id !== fresh.id)
    if (shownEarlier === undefined) throw new Error('no other idea')

    const later = mustPick({
      ...setup(),
      day: START,
      shown: rememberSurprise([], START, shownEarlier),
    })

    expect(later.id).toBe(shownEarlier.id)
  })

  it('FR-3.a offers a new surprise on the next calendar day', () => {
    const offered = simulate(setup(), 2)

    expect(offered.map((record) => record.day)).toEqual([
      START,
      addDays(START, 1),
    ])
    expect(offered[0]?.ideaId).not.toBe(offered[1]?.ideaId)
  })

  it('FR-3.a gives back the same surprise when the clock is set back to a day already shown, and forward again', () => {
    const today = addDays(START, 1)
    const first = mustPick({ ...setup(), day: START, shown: [] })
    let shown = rememberSurprise([], START, first)
    const second = mustPick({ ...setup(), day: today, shown })
    shown = rememberSurprise(shown, today, second)

    expect(mustPick({ ...setup(), day: START, shown }).id).toBe(first.id)
    expect(mustPick({ ...setup(), day: today, shown }).id).toBe(second.id)
  })

  it('FR-3.a does not repeat a recent surprise when the clock is set back to a day never shown', () => {
    const offered = simulate(setup(), 10)
    const shown = offered.reduce<SurpriseRecord[]>(
      (records, record) =>
        rememberSurprise(records, record.day, {
          id: record.ideaId,
          area: record.area,
        }),
      [],
    )

    const earlier = mustPick({ ...setup(), day: addDays(START, -3), shown })

    expect(offered.map((record) => record.ideaId)).not.toContain(earlier.id)
  })

  it('FR-3.a changes from day to day without any record, because it is seeded by the date', () => {
    const ids = new Set(
      [0, 1, 2, 3, 4, 5, 6].map(
        (offset) =>
          mustPick({ ...setup(), day: addDays(START, offset), shown: [] }).id,
      ),
    )

    expect(ids.size).toBeGreaterThan(1)
  })

  it('FR-3.b never offers a hidden idea, and replaces a surprise hidden during the day', () => {
    const first = mustPick({ ...setup(), day: START, shown: [] })
    const shown = rememberSurprise([], START, first)

    const replacement = mustPick({
      ...setup({ hiddenIds: new Set([first.id]) }),
      day: START,
      shown,
    })
    expect(replacement.id).not.toBe(first.id)

    const hiddenIds = new Set(
      LIBRARY.filter((_, index) => index % 3 === 0).map((idea) => idea.id),
    )
    for (const record of simulate(setup({ hiddenIds }), 365)) {
      expect(hiddenIds.has(record.ideaId), record.ideaId).toBe(false)
    }
  })

  it('FR-3.b never offers a draft', () => {
    const draft: OwnIdea = {
      id: 'own:draft',
      draft: true,
      title: 'Write a haiku',
      area: 'creativity',
      minutes: 5,
      energy: 'low',
      tinyStep: 'Count five syllables',
    }
    const onlyDraftLeft = setup({ ideas: ideasToSuggest([], [], [draft]) })

    expect(pickSurprise({ ...onlyDraftLeft, day: START, shown: [] })).toBe(
      undefined,
    )
  })

  it(`FR-3.b does not repeat a surprise within ${String(NO_REPEAT_DAYS)} days over a year`, () => {
    const offered = simulate(setup(), 365)

    expect(offered).toHaveLength(365)
    expect(smallestRepeatGap(offered)).toBeGreaterThanOrEqual(NO_REPEAT_DAYS)
  })

  it('FR-3.b with fewer eligible ideas than days, brings one back only after all the others were shown', () => {
    const tenIds = [
      'body-001',
      'body-002',
      'mind-001',
      'mind-002',
      'creativity-001',
      'nature-001',
      'home-001',
      'social-001',
      'career-001',
      'skills-001',
    ]
    const ten = ALL_IDEAS.filter((idea) => tenIds.includes(idea.id))
    expect(ten).toHaveLength(10)

    const offered = simulate(setup({ ideas: ten }), 40)

    expect(offered).toHaveLength(40)
    expect(new Set(offered.slice(0, 10).map((r) => r.ideaId)).size).toBe(10)
    expect(smallestRepeatGap(offered)).toBe(10)
  })

  it('FR-3.b offers the one eligible idea every day when only one is left', () => {
    const one = ALL_IDEAS.filter((idea) => idea.id === 'nature-001')

    const offered = simulate(setup({ ideas: one }), 5)

    expect(offered.map((record) => record.ideaId)).toEqual(
      Array<string>(5).fill('nature-001'),
    )
  })

  it('FR-3.b offers nothing, without failing, when no idea is eligible', () => {
    expect(
      pickSurprise({ ...setup({ ideas: [] }), day: START, shown: [] }),
    ).toBe(undefined)
  })

  it('FR-3.c comes from at least 3 different areas over any 7 days', () => {
    for (const week of weeks(simulate(setup(), 365), 365)) {
      expect(week.shown).toBe(7)
      expect(week.areas).toBeGreaterThanOrEqual(3)
    }
  })

  it('FR-3.c keeps 3 areas a week when the app is opened only some days', () => {
    for (const step of [2, 3]) {
      for (const week of weeks(simulate(setup(), 365, step), 365)) {
        expect(week.areas).toBeGreaterThanOrEqual(Math.min(3, week.shown))
      }
    }
  })

  it('FR-3.c keeps 3 areas a week when the interview leans on one area', () => {
    const preferences: Preferences = {
      ...NO_PREFERENCES,
      exploreAreas: ['creativity'],
    }

    for (const week of weeks(simulate(setup({ preferences }), 365), 365)) {
      expect(week.areas).toBeGreaterThanOrEqual(3)
    }
  })

  it('FR-1.d never offers an idea from an area marked "avoid"', () => {
    const preferences: Preferences = {
      ...NO_PREFERENCES,
      avoidAreas: ['social', 'career', 'body'],
    }

    const offered = simulate(setup({ preferences }), 365)

    expect(offered).toHaveLength(365)
    for (const record of offered) {
      expect(preferences.avoidAreas, record.ideaId).not.toContain(record.area)
    }
  })

  it('FR-1 leans towards the areas the owner wants to explore', () => {
    const preferences: Preferences = {
      ...NO_PREFERENCES,
      exploreAreas: ['creativity'],
    }

    const offered = simulate(setup({ preferences }), 365)
    const creativity = offered.filter((r) => r.area === 'creativity').length

    // Without a lean each area would get about 365 / 9, roughly 41 days.
    expect(creativity).toBeGreaterThan(60)
  })
})

describe('the record of surprises shown', () => {
  it('keeps one surprise per day, replacing the earlier one of that day', () => {
    const records = rememberSurprise(
      rememberSurprise([], START, { id: 'body-001', area: 'body' }),
      START,
      { id: 'mind-001', area: 'mind' },
    )

    expect(records).toEqual([{ day: START, ideaId: 'mind-001', area: 'mind' }])
  })

  it(`forgets surprises from ${String(NO_REPEAT_DAYS)} or more days ago`, () => {
    let records: SurpriseRecord[] = []
    for (let offset = 0; offset <= NO_REPEAT_DAYS; offset++) {
      records = rememberSurprise(records, addDays(START, offset), {
        id: `body-${String(offset).padStart(3, '0')}`,
        area: 'body',
      })
    }

    expect(records).toHaveLength(NO_REPEAT_DAYS)
    expect(records.map((record) => record.day)).not.toContain(START)
  })
})
