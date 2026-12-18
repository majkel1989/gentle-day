import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { ENGLISH, OFFERED_LANGUAGES, POLISH } from '../i18n/languages.ts'
import { findBannedPolishWords, findBannedWords } from './bannedWords.ts'

/**
 * NFR-6 over all on-screen text. The words live in the message catalogs and the idea library, so
 * every string in them is read, also those only a rare failure shows. A second check keeps text
 * from being written anywhere else (D-36).
 */
const CATALOGS = import.meta.glob<string>('../i18n/catalogs/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const LIBRARY_SOURCES = import.meta.glob<string>(
  ['../library/*.ts', '!../library/*.test.ts'],
  { query: '?raw', import: 'default', eager: true },
)

/** The installed app's name and description are on screen too. */
const PAGE = import.meta.glob<string>(
  ['../../index.html', '../../vite.config.ts'],
  { query: '?raw', import: 'default', eager: true },
)

const APP_SOURCES = import.meta.glob<string>(
  [
    '../**/*.{ts,tsx}',
    '!../**/*.test.{ts,tsx}',
    '!../test/**',
    '!../i18n/catalogs/**',
    '!../library/**',
    // The list of banned words itself.
    '!./bannedWords.ts',
  ],
  { query: '?raw', import: 'default', eager: true },
)

/** Each catalog is checked against its own language's list; a new catalog needs one here. */
const BANNED_BY_CATALOG: Partial<Record<string, typeof findBannedWords>> = {
  '../i18n/catalogs/en.ts': findBannedWords,
  '../i18n/catalogs/pl.ts': findBannedPolishWords,
}

/** The one module of the library that is not English. */
const BANNED_BY_PATH: typeof BANNED_BY_CATALOG = {
  ...BANNED_BY_CATALOG,
  '../library/pl.ts': findBannedPolishWords,
}

/** Warning signs that would pressure as much as words do (NFR-6.b). */
const WARNING_SIGNS = /[⚠❗❕‼⛔🚨🔴❌]/u

interface Text {
  text: string
  /** Written between tags, so it is on screen as it stands. */
  markup: boolean
}

/** The message of a thrown error is for developers; screens show their own words. */
function isThrown(node: ts.Node): boolean {
  const parent = node.parent
  const call = ts.isTemplateSpan(parent) ? parent.parent.parent : parent
  const thrown = ts.isTemplateExpression(call) ? call.parent : call
  return ts.isNewExpression(thrown) && thrown.expression.getText() === 'Error'
}

function textsOf(path: string, code: string): Text[] {
  const file = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true)
  const texts: Text[] = []
  function visit(node: ts.Node): void {
    if (
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    ) {
      const text = node.text.replace(/\s+/g, ' ').trim()
      if (text !== '' && !isThrown(node)) {
        texts.push({ text, markup: ts.isJsxText(node) })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return texts
}

/**
 * Looks like words for a person: text between tags, or a string that starts like a sentence or a
 * label. Messages for developers start with the app's name and are left out.
 */
function isWording({ text, markup }: Text): boolean {
  if (text.startsWith('Gentle Day:')) return false
  return markup ? /\p{L}/u.test(text) : /^\p{Lu}['’\p{Ll}]/u.test(text)
}

/** Each language is named in its own words, the same in every language. */
const LANGUAGE_NAMES: ReadonlySet<string> = new Set(
  [ENGLISH, POLISH].map((language) => language.name),
)

const ALL_TEXTS = [
  ...Object.entries({ ...CATALOGS, ...LIBRARY_SOURCES }).flatMap(
    ([path, code]) => textsOf(path, code).map(({ text }) => ({ path, text })),
  ),
  ...Object.entries(PAGE).flatMap(([path, code]) =>
    path.endsWith('.html')
      ? [{ path, text: code }]
      : textsOf(path, code).map(({ text }) => ({ path, text })),
  ),
]

describe('calm wording on every screen', () => {
  it('NFR-6.a the check reads strings and JSX text, not comments', () => {
    const sample = [
      '// you failed, in a comment',
      'const a = `You missed ${String(1)} days`',
      'const b = <p title="Overdue">Keep your streak</p>',
    ].join('\n')

    expect(
      textsOf('sample.tsx', sample).flatMap(({ text }) =>
        findBannedWords(text),
      ),
    ).toEqual(['missed', 'overdue', 'streak'])
  })

  it('NFR-6.a the check reads every catalog, the library and the page', () => {
    const texts = ALL_TEXTS.map(({ text }) => text)

    expect(texts).toContain('Picked for today')
    expect(texts).toContain('Let go. That is fine.')
    expect(Object.keys(CATALOGS).sort()).toEqual(
      Object.keys(BANNED_BY_CATALOG).sort(),
    )
    for (const { code } of OFFERED_LANGUAGES) {
      expect(Object.keys(CATALOGS)).toContain(`../i18n/catalogs/${code}.ts`)
    }
    expect(Object.keys(LIBRARY_SOURCES).length).toBeGreaterThan(9)
    expect(Object.keys(PAGE)).toHaveLength(2)
  })

  it('NFR-6.a, NFR-6.c no on-screen text pressures or claims a health benefit', () => {
    const found = ALL_TEXTS.flatMap(({ path, text }) =>
      (BANNED_BY_PATH[path] ?? findBannedWords)(text).map((term) => ({
        path,
        term,
        text,
      })),
    )

    expect(found).toEqual([])
  })

  it('NFR-6.a no on-screen text is written outside the catalogs and the library', () => {
    const found = Object.entries(APP_SOURCES).flatMap(([path, code]) =>
      textsOf(path, code)
        .filter((item) => isWording(item) && !LANGUAGE_NAMES.has(item.text))
        .map(({ text }) => ({ path, text })),
    )

    expect(found).toEqual([])
    expect(Object.keys(APP_SOURCES)).toContain('../App.tsx')
  })

  it('NFR-6.b no text carries a warning sign', () => {
    expect(ALL_TEXTS.filter(({ text }) => WARNING_SIGNS.test(text))).toEqual([])
  })
})
