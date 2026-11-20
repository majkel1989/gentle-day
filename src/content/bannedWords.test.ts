import { describe, expect, it } from 'vitest'
import { findBannedWords } from './bannedWords.ts'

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
