import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { findBannedWords } from './bannedWords.ts'

/**
 * NFR-6 over all on-screen text: every string and piece of JSX text the app is built from, so a
 * message that only a rare failure shows is checked too. Comments are not on screen.
 */
const SOURCES = import.meta.glob<string>(
  [
    '../**/*.{ts,tsx}',
    '../../vite.config.ts',
    '!../**/*.test.{ts,tsx}',
    '!../test/**',
    // The list of banned words itself.
    '!./bannedWords.ts',
  ],
  { query: '?raw', import: 'default', eager: true },
)

const PAGE = import.meta.glob<string>('../../index.html', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** Warning signs that would pressure as much as words do (NFR-6.b). */
const WARNING_SIGNS = /[⚠❗❕‼⛔🚨🔴❌]/u

function textsOf(path: string, code: string): string[] {
  const file = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true)
  const texts: string[] = []
  function visit(node: ts.Node): void {
    if (
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    ) {
      const text = node.text.replace(/\s+/g, ' ').trim()
      if (text !== '') texts.push(text)
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return texts
}

const ALL_TEXTS: readonly { path: string; text: string }[] = [
  ...Object.entries(SOURCES).flatMap(([path, code]) =>
    textsOf(path, code).map((text) => ({ path, text })),
  ),
  ...Object.entries(PAGE).map(([path, text]) => ({ path, text })),
]

describe('calm wording on every screen', () => {
  it('NFR-6.a the check reads strings and JSX text, not comments', () => {
    const sample = [
      '// you failed, in a comment',
      'const a = `You missed ${String(1)} days`',
      'const b = <p title="Overdue">Keep your streak</p>',
    ].join('\n')

    expect(
      textsOf('sample.tsx', sample).flatMap((text) => findBannedWords(text)),
    ).toEqual(['missed', 'overdue', 'streak'])
  })

  it('NFR-6.a the check covers the screens, the library and the page', () => {
    const texts = ALL_TEXTS.map(({ text }) => text)

    expect(texts).toContain('Picked for today')
    expect(texts).toContain('Let go. That is fine.')
    expect(
      Object.keys(SOURCES).some((path) => path.includes('/library/')),
    ).toBe(true)
    expect(Object.keys(PAGE)).toHaveLength(1)
  })

  it('NFR-6.a, NFR-6.c no on-screen text pressures or claims a health benefit', () => {
    const found = ALL_TEXTS.flatMap(({ path, text }) =>
      findBannedWords(text).map((term) => ({ path, term, text })),
    )

    expect(found).toEqual([])
  })

  it('NFR-6.b no text carries a warning sign', () => {
    expect(ALL_TEXTS.filter(({ text }) => WARNING_SIGNS.test(text))).toEqual([])
  })
})
