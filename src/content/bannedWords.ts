/**
 * Words and phrases that may never appear in on-screen text (NFR-6). The first group counts failure or
 * pressures; the second claims health or therapy benefits. Whole words only, in any letter case.
 */
const PRESSURE_TERMS = [
  'overdue',
  'missed',
  'streak',
  'streaks',
  'failed',
  'failure',
  'behind',
  'lazy',
  'you should',
  'you must',
  'you have to',
  'you need to',
]

const HEALTH_CLAIM_TERMS = [
  'therapy',
  'therapeutic',
  'cure',
  'heal',
  'healing',
  'diagnose',
  'anxiety',
  'depression',
  'depressed',
  'disorder',
  'burnout',
  'mental health',
  'reduce stress',
  'relieve stress',
  'lower stress',
  'stress relief',
]

const BANNED_TERMS = [...PRESSURE_TERMS, ...HEALTH_CLAIM_TERMS]

function wholeWord(term: string): RegExp {
  return new RegExp(`\\b${term.replace(/ /g, '\\s+')}\\b`, 'i')
}

const BANNED_PATTERNS = BANNED_TERMS.map((term) => ({
  term,
  pattern: wholeWord(term),
}))

/** The banned words found in the text, in the order they appear. Empty means the text is calm. */
export function findBannedWords(text: string): string[] {
  return BANNED_PATTERNS.flatMap(({ term, pattern }) => {
    const match = pattern.exec(text)
    return match ? [{ term, at: match.index }] : []
  })
    .sort((a, b) => a.at - b.at)
    .map(({ term }) => term)
}
