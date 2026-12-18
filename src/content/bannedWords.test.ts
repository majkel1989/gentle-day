import { describe, expect, it } from 'vitest'
import { findBannedPolishWords, findBannedWords } from './bannedWords.ts'

describe('Polish banned words (NFR-6.a, NFR-6.c)', () => {
  it.each([
    'zaległy',
    'zaległości',
    'Przegapione',
    'seria',
    'serię',
    'porażka',
    'porażce',
    'nie udało się',
    'w tyle',
    'opóźnienie',
    'spóźnione',
    'leniwy',
    'lenistwo',
    'powinieneś',
    'powinnaś',
    'powinno się',
    'musisz',
    'musiałaś',
    'trzeba',
    'terapia',
    'terapeutyczny',
    'leczy',
    'leczenie',
    'uzdrawia',
    'diagnoza',
    'lęk',
    'lękiem',
    'depresja',
    'depresyjny',
    'zaburzenia',
    'wypalenie zawodowe',
    'zdrowiu psychicznemu',
    'zmniejsza stres',
    'antystresowy',
  ])('finds "%s"', (text) => {
    expect(findBannedPolishWords(`Oto ${text} dzisiaj.`)).not.toEqual([])
  })

  it('leaves calm words that look alike alone', () => {
    // "lecz" means "but", "musi" speaks of no one, "tył" is just the back of a thing.
    expect(
      findBannedPolishWords(
        'Małe, lecz miłe. Nic nie musi się wydarzyć. Tylne drzwi.',
      ),
    ).toEqual([])
  })
})

describe('the banned-word check', () => {
  it('NFR-6.a finds words that pressure or count failures, in any letter case', () => {
    expect(findBannedWords('You have an Overdue list')).toEqual(['overdue'])
    expect(findBannedWords('Keep the streak going')).toEqual(['streak'])
    expect(findBannedWords('You should try this')).toEqual(['you should'])
  })

  it('NFR-6.c finds claims about health or therapy', () => {
    expect(findBannedWords('A walk that can cure your anxiety')).toEqual([
      'cure',
      'anxiety',
    ])
  })

  it('NFR-6.a finds whole words only, so ordinary words are left alone', () => {
    expect(findBannedWords('Take a healthy, gentle walk')).toEqual([])
    expect(findBannedWords('Walk into the shadows behindthesheds')).toEqual([])
  })

  it('NFR-6.a lets calm text through', () => {
    expect(findBannedWords('Open the window and notice three sounds')).toEqual(
      [],
    )
  })
})
