import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import { logIdea, removeOwnIdea, saveOwnIdea } from '../data/ideas.ts'
import { JourneyPage } from '../journey/JourneyPage.tsx'
import { AREAS, type AreaId } from '../library/areas.ts'
import { LIBRARY } from '../library/index.ts'
import { resetDb } from '../test/resetDb.ts'
import { NightSky } from './NightSky.tsx'
import { CELL_RADIUS, drawSky } from './sky.ts'

const AREA_IDS = AREAS.map((area) => area.id)

/** 12 tries in 5 areas. */
const TWELVE: AreaId[] = Array.from(
  { length: 12 },
  (_, index) => AREA_IDS[index % 5] ?? 'body',
)

function ideaIn(area: AreaId, nth = 0): string {
  const idea = LIBRARY.filter((entry) => entry.area === area).at(nth)
  if (!idea) throw new Error(`No idea ${String(nth)} in ${area}`)
  return idea.id
}

async function journeySky(): Promise<{ name: string; markup: string }> {
  const view = render(<JourneyPage />)
  await screen.findByRole('heading', { name: 'Your sky' })
  const picture = screen.getByRole('img')
  const name = screen.getByTestId('sky-description').textContent
  const markup = picture.innerHTML
  view.unmount()
  return { name, markup }
}

beforeEach(async () => {
  await resetDb()
})

describe('the night sky', () => {
  it('FR-7.a each tried idea adds one star', () => {
    const count = (areas: AreaId[]) =>
      drawSky(areas).constellations.flatMap((group) => group.stars).length

    expect(count([])).toBe(0)
    expect(count(TWELVE)).toBe(12)
    expect(count([...TWELVE, 'body'])).toBe(13)
  })

  it('FR-7.a each area has its own shape and colour', () => {
    const { constellations } = drawSky(AREA_IDS)

    expect(new Set(constellations.map((group) => group.shape)).size).toBe(9)
    expect(new Set(constellations.map((group) => group.className)).size).toBe(9)
  })

  it('FR-7.a the stars of an area gather apart from the other areas', () => {
    const many = AREA_IDS.flatMap((area) => Array<AreaId>(40).fill(area))
    const { constellations } = drawSky(many)

    for (const group of constellations) {
      for (const star of group.stars) {
        expect(
          Math.hypot(star.x - group.centre.x, star.y - group.centre.y),
        ).toBeLessThanOrEqual(CELL_RADIUS + 0.1)
      }
      for (const other of constellations.filter((next) => next !== group)) {
        expect(
          Math.hypot(
            other.centre.x - group.centre.x,
            other.centre.y - group.centre.y,
          ),
        ).toBeGreaterThan(2 * CELL_RADIUS)
      }
    }
  })

  it('FR-7.b a new star never moves or takes away an earlier one', () => {
    let tried: AreaId[] = []
    let before = drawSky(tried)
    for (let index = 0; index < 300; index += 1) {
      tried = [...tried, AREA_IDS[(index * 7) % 4] ?? 'body']
      const after = drawSky(tried)
      for (const group of before.constellations) {
        const grown = after.constellations.find(
          (next) => next.className === group.className,
        )
        expect(grown?.stars.slice(0, group.stars.length)).toEqual(group.stars)
      }
      before = after
    }
  })

  it('FR-7.b skips and gaps between days change nothing, and a deleted idea keeps its star', async () => {
    await logIdea(ideaIn('body'), 'tried', '2026-01-01')
    const own = await saveOwnIdea({
      title: 'Knot practice',
      area: 'skills',
      minutes: 5,
      energy: 'low',
      tinyStep: 'Find a string',
    })
    await logIdea(own.id, 'tried', '2026-01-02')
    const before = await journeySky()

    await logIdea(ideaIn('mind'), 'skipped', '2026-06-01')
    await removeOwnIdea(own.id)

    expect(await journeySky()).toEqual(before)
    expect(before.name).toBe('2 stars in 2 constellations')
  })

  it('FR-7.b no code takes a try out of the log', () => {
    const sources = import.meta.glob<string>(
      ['../**/*.{ts,tsx}', '!../**/*.test.*', '!../test/**'],
      { query: '?raw', import: 'default', eager: true },
    )

    expect(Object.keys(sources).length).toBeGreaterThan(20)
    for (const [path, source] of Object.entries(sources)) {
      expect(source, path).not.toMatch(
        /ideaLog\b[^;\n]*\.(delete|bulkDelete|clear|put|update|modify)\(/,
      )
    }
  })

  it('FR-7.c the same data gives the same picture, in any order of writing', async () => {
    const tries = [
      ['2026-12-01', ideaIn('body')],
      ['2026-12-02', ideaIn('nature')],
      ['2026-12-03', ideaIn('body', 1)],
    ] as const
    for (const [day, id] of tries) await logIdea(id, 'tried', day)
    const first = await journeySky()

    await resetDb()
    for (const [day, id] of [...tries].reverse()) {
      await logIdea(id, 'tried', day)
    }

    expect(await journeySky()).toEqual(first)
  })

  it('FR-7.a the same idea logged twice on one day is one star, and on another day a second', async () => {
    await logIdea(ideaIn('body'), 'tried', '2026-12-01')
    await logIdea(ideaIn('body'), 'tried', '2026-12-01')
    await logIdea(ideaIn('body'), 'tried', '2026-12-02')

    expect((await journeySky()).name).toBe('2 stars in 1 constellation')
  })

  it.each([
    [[] as AreaId[], 'A quiet night sky. Each idea you try adds a star.'],
    [['body'] as AreaId[], '1 star in 1 constellation'],
    [TWELVE, '12 stars in 5 constellations'],
  ])('FR-7.d has a text description (%#)', (areas, text) => {
    render(<NightSky stars={areas} />)

    expect(screen.getByRole('img', { name: text })).toBeInTheDocument()
    expect(findBannedWords(document.body.textContent)).toEqual([])
  })

  it('FR-7.a names only the areas that have stars', () => {
    render(<NightSky stars={['social', 'nature']} />)

    expect(
      screen.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual(['Nature', 'Gentle social steps'])
  })

  it('FR-7.b a star whose area is unknown is still drawn, without moving the others', () => {
    const known = drawSky(['body'])
    const withUnknown = drawSky(['body', undefined])

    expect(withUnknown.constellations[0]).toEqual(known.constellations[0])
    expect(withUnknown.constellations).toHaveLength(2)
  })
})
