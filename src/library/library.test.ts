import { describe, expect, it } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import { en } from '../i18n/catalogs/en.ts'
import { AREAS, LIBRARY } from './index.ts'

const NINE_AREAS = [
  'body',
  'mind',
  'creativity',
  'learning',
  'skills',
  'nature',
  'home',
  'social',
  'career',
]
const ENERGIES = ['low', 'medium', 'high']

function ideasIn(area: string) {
  return LIBRARY.filter((idea) => idea.area === area)
}

describe('the built-in idea library', () => {
  it('FR-2.a holds at least 150 ideas', () => {
    expect(LIBRARY.length).toBeGreaterThanOrEqual(150)
  })

  it('FR-2.a covers the nine areas, each with at least 15 ideas', () => {
    expect(AREAS.map((area) => area.id)).toEqual(NINE_AREAS)
    for (const id of NINE_AREAS) {
      expect(ideasIn(id).length, `ideas in ${id}`).toBeGreaterThanOrEqual(15)
    }
  })

  it('FR-2.a gives every area a name to show', () => {
    for (const area of AREAS) {
      expect(en.areas[area.id].trim(), `name of ${area.id}`).not.toBe('')
    }
  })

  it('FR-2.a gives every idea a title, an area, a rough time, an energy level and a tiny first step', () => {
    for (const idea of LIBRARY) {
      expect(idea.title.trim(), `title of ${idea.id}`).not.toBe('')
      expect(NINE_AREAS, `area of ${idea.id}`).toContain(idea.area)
      expect(ENERGIES, `energy of ${idea.id}`).toContain(idea.energy)
      expect(idea.tinyStep.trim(), `first step of ${idea.id}`).not.toBe('')
      expect(Number.isInteger(idea.minutes), `minutes of ${idea.id}`).toBe(true)
      expect(idea.minutes % 5, `minutes of ${idea.id}`).toBe(0)
      expect(idea.minutes, `minutes of ${idea.id}`).toBeGreaterThanOrEqual(5)
      expect(idea.minutes, `minutes of ${idea.id}`).toBeLessThanOrEqual(120)
    }
  })

  it('FR-2.a keeps the optional door either meaningful or absent', () => {
    for (const idea of LIBRARY) {
      if (idea.door !== undefined) {
        expect(idea.door.trim(), `door of ${idea.id}`).not.toBe('')
      }
    }
    const withDoor = LIBRARY.filter((idea) => idea.door !== undefined)
    expect(withDoor.length).toBeGreaterThanOrEqual(LIBRARY.length / 2)
  })

  it('FR-2.a gives each idea a stable ID made of its area and a number, never repeated', () => {
    const ids = LIBRARY.map((idea) => idea.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const idea of LIBRARY) {
      expect(idea.id).toMatch(new RegExp(`^${idea.area}-\\d{3}$`))
    }
  })

  it('FR-2.a gives no two ideas the same title', () => {
    const titles = LIBRARY.map((idea) => idea.title.trim().toLowerCase())
    expect(new Set(titles).size).toBe(titles.length)
  })

  it('FR-2.a keeps text short enough for a card on a phone', () => {
    for (const idea of LIBRARY) {
      expect(idea.title.length, `title of ${idea.id}`).toBeLessThanOrEqual(60)
      expect(idea.tinyStep.length, `step of ${idea.id}`).toBeLessThanOrEqual(
        140,
      )
      expect(
        (idea.door ?? '').length,
        `door of ${idea.id}`,
      ).toBeLessThanOrEqual(140)
    }
  })

  it('FR-6.c offers every energy level in every area, so a low-energy swap exists', () => {
    for (const id of NINE_AREAS) {
      for (const energy of ENERGIES) {
        const count = ideasIn(id).filter(
          (idea) => idea.energy === energy,
        ).length
        expect(count, `${energy}-energy ideas in ${id}`).toBeGreaterThanOrEqual(
          3,
        )
      }
    }
  })

  it('NFR-6.a uses no banned word, pressure phrase or health claim in any idea', () => {
    for (const idea of LIBRARY) {
      const text = [idea.title, idea.tinyStep, idea.door ?? ''].join(' ')
      expect(findBannedWords(text), `words in ${idea.id}`).toEqual([])
    }
  })
})
