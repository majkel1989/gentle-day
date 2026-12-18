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

/**
 * The Polish list (D-36). Each entry is a pattern, because Polish words change their endings.
 * `\p{L}*` stands for "any ending".
 */
const POLISH_TERMS = [
  // Pressure and counted failures.
  String.raw`zaległ\p{L}+`,
  String.raw`przegapi\p{L}*`,
  String.raw`przeoczy\p{L}*`,
  String.raw`seri[aięąeo]\p{L}*`,
  String.raw`poraż[kc]\p{L}*`,
  String.raw`nieudan\p{L}*`,
  String.raw`nie udało`,
  String.raw`w tyle`,
  String.raw`opóźni\p{L}*`,
  String.raw`spóźni\p{L}*`,
  String.raw`leni(?:w|stw)\p{L}*`,
  String.raw`leń`,
  String.raw`powin(?:ien|n)\p{L}*`,
  String.raw`musisz`,
  String.raw`musicie`,
  String.raw`musiał\p{L}*`,
  String.raw`trzeba`,
  // Health and therapy claims. "lecz" on its own means "but".
  String.raw`terap\p{L}*`,
  String.raw`(?:wy)?lecz(?:y|en|nic)\p{L}*`,
  String.raw`uzdr\p{L}+`,
  String.raw`(?:z)?diagnoz\p{L}*`,
  String.raw`lęk(?:u|i|iem|ów|ami|ach|ow\p{L}+)?`,
  String.raw`depres\p{L}+`,
  String.raw`zaburze\p{L}+`,
  String.raw`wypaleni\p{L}*`,
  String.raw`zdrowi\p{L}* psychiczn\p{L}*`,
  String.raw`(?:redukuj|zmniejsz|obniż|łagodz)\p{L}* stres\p{L}*`,
  String.raw`antystres\p{L}*`,
]

// `\b` knows only Latin letters without accents, so the edges are spelled out.
const POLISH_PATTERNS = POLISH_TERMS.map((term) => ({
  term,
  pattern: new RegExp(
    String.raw`(?<!\p{L})(?:${term.replace(/ /g, String.raw`\s+`)})(?!\p{L})`,
    'iu',
  ),
}))

function findIn(
  patterns: readonly { term: string; pattern: RegExp }[],
  text: string,
): string[] {
  return patterns
    .flatMap(({ term, pattern }) => {
      const match = pattern.exec(text)
      return match ? [{ term, at: match.index }] : []
    })
    .sort((a, b) => a.at - b.at)
    .map(({ term }) => term)
}

/** The banned words found in the text, in the order they appear. Empty means the text is calm. */
export function findBannedWords(text: string): string[] {
  return findIn(BANNED_PATTERNS, text)
}

/** The same for Polish text; each answer is the pattern that matched. */
export function findBannedPolishWords(text: string): string[] {
  return findIn(POLISH_PATTERNS, text)
}
