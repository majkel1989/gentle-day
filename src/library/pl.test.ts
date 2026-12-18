import { describe, expect, it } from 'vitest'
import { findBannedPolishWords } from '../content/bannedWords.ts'
import { POLISH } from '../i18n/languages.ts'
import { LIBRARY } from './index.ts'
import { PL_IDEAS } from './pl.ts'

/** Every idea with its Polish words; an idea that has none fails the first test. */
const PAIRS = LIBRARY.map((idea) => ({ idea, text: PL_IDEAS[idea.id] }))

const words = (id: string) => {
  const text = PL_IDEAS[id]
  return text ? [text.title, text.tinyStep, text.door ?? ''].join(' ') : ''
}

describe('the built-in ideas in Polish (FR-11.c)', () => {
  it('FR-11.c gives every idea, and nothing else, Polish words', () => {
    expect(Object.keys(PL_IDEAS).sort()).toEqual(
      LIBRARY.map((idea) => idea.id).sort(),
    )
    expect(POLISH.ideas).toBe(PL_IDEAS)
  })

  it('FR-11.c gives each a title, a first step, and a door where the English has one', () => {
    for (const { idea, text } of PAIRS) {
      expect(text?.title.trim(), `title of ${idea.id}`).toBeTruthy()
      expect(text?.tinyStep.trim(), `first step of ${idea.id}`).toBeTruthy()
      expect(Boolean(text?.door?.trim()), `door of ${idea.id}`).toBe(
        idea.door !== undefined,
      )
    }
  })

  it('FR-11.c leaves no line in English and gives no two ideas one title', () => {
    for (const { idea, text } of PAIRS) {
      expect(text?.title, `title of ${idea.id}`).not.toBe(idea.title)
      expect(text?.tinyStep, `step of ${idea.id}`).not.toBe(idea.tinyStep)
    }
    const titles = PAIRS.map(({ text }) => text?.title.trim().toLowerCase())
    expect(new Set(titles).size).toBe(titles.length)
  })

  it('NFR-3 keeps text short enough for a card on a phone', () => {
    for (const { idea, text } of PAIRS) {
      expect(text?.title.length, `title of ${idea.id}`).toBeLessThanOrEqual(60)
      expect(text?.tinyStep.length, `step of ${idea.id}`).toBeLessThanOrEqual(
        140,
      )
      expect(
        (text?.door ?? '').length,
        `door of ${idea.id}`,
      ).toBeLessThanOrEqual(140)
    }
  })

  it('NFR-6.a uses no banned word, pressure phrase or health claim in any idea', () => {
    for (const { idea } of PAIRS) {
      expect(
        findBannedPolishWords(words(idea.id)),
        `words in ${idea.id}`,
      ).toEqual([])
    }
  })

  it('FR-11.e no idea says whether the owner is a woman or a man', () => {
    // Second-person past and conditional forms, and the usual gendered adjectives.
    const gendered =
      /\p{L}+(łeś|łaś|łbyś|łabyś)(?!\p{L})|(?<!\p{L})(gotow[ya]|pewien|pewna|sam[ay]?)(?!\p{L})/iu

    for (const { idea } of PAIRS) {
      expect(words(idea.id), `words of ${idea.id}`).not.toMatch(gendered)
    }
  })
})
