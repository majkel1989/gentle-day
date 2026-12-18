import { describe, expect, it } from 'vitest'

/**
 * NFR-6.b: no red or warning colour can reach an unfinished item, because the styles hold none at
 * all. The one exception is the night sky, whose stars are only things already tried.
 */
const STYLES = import.meta.glob<string>('./*.css', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const COMPONENTS = import.meta.glob<string>(
  ['../**/*.tsx', '!../**/*.test.tsx'],
  { query: '?raw', import: 'default', eager: true },
)

/** Named colours and functions that would slip past the hex check. */
const OTHER_COLOUR_FORMS =
  /(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix)\(|(?:color|background|border|outline|fill|stroke|shadow)[\w-]*\s*:[^;]*\b(?:red|crimson|firebrick|maroon|tomato|coral|orange|orangered|darkred|darkorange|gold|yellow|salmon|pink|magenta|fuchsia)\b/i

const STAR_RULE = /\.star-[a-z]+\s*\{[^}]*\}/g

/** A clearly coloured red, orange or amber. Warm paper and grey borders have too little colour. */
function isWarning(hex: string): boolean {
  // A short form such as #f00 doubles each digit; any alpha at the end is left off.
  const full = hex.length < 6 ? hex.replace(/./g, '$&$&') : hex
  const value = parseInt(full.slice(0, 6), 16)
  const r = value >> 16
  const g = (value >> 8) & 255
  const b = value & 255
  const max = Math.max(r, g, b)
  const spread = max - Math.min(r, g, b)
  if (spread < 60) return false
  const sector =
    max === r
      ? (g - b) / spread
      : max === g
        ? (b - r) / spread + 2
        : (r - g) / spread + 4
  const hue = (sector * 60 + 360) % 360
  return hue <= 50 || hue >= 330
}

function withoutComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

const CSS = withoutComments(Object.values(STYLES).join('\n'))

describe('calm colours', () => {
  it('NFR-6.b the check knows a warning colour from a calm one', () => {
    for (const hex of ['f00', 'd32f2f', 'ff9800', 'ffc107', 'e91e63']) {
      expect(isWarning(hex), hex).toBe(true)
    }
    for (const hex of ['f6f3ee', '8a8577', '3b5488', 'ffffff', '13162a']) {
      expect(isWarning(hex), hex).toBe(false)
    }
  })

  it('NFR-6.b no style holds a red or warning colour', () => {
    const colours = [
      ...CSS.replace(STAR_RULE, '').matchAll(/#([0-9a-f]{3,8})\b/gi),
    ].map((match) => match[1])

    expect(colours.length).toBeGreaterThan(15)
    expect(colours.filter(isWarning)).toEqual([])
    expect(CSS).not.toMatch(OTHER_COLOUR_FORMS)
  })

  it('NFR-6.b no screen sets a colour of its own', () => {
    const inline = Object.entries(COMPONENTS).filter(([, code]) =>
      /\sstyle=|(?:fill|stroke|color)=["{]\s*['"]?#/.test(code),
    )

    expect(Object.keys(COMPONENTS).length).toBeGreaterThan(10)
    expect(inline.map(([path]) => path)).toEqual([])
  })

  it('NFR-3.b no text size is fixed in pixels', () => {
    expect(CSS).not.toMatch(/(?:font-size|--text-[a-z]+)\s*:[^;]*\dpx/)
  })
})
