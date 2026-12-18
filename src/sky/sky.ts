import { AREAS, type AreaId } from '../library/areas.ts'

/** The size of one area's part of the sky, and how far its stars may reach from its centre. */
export const CELL = 100
export const CELL_RADIUS = 42
const COLUMNS = 3

/** One shape to an area, drawn around 0,0 (FR-7.a). */
const SHAPES: Record<AreaId | 'other', string> = {
  body: 'M0-3a3 3 0 1 1 0 6a3 3 0 1 1 0-6z',
  mind: 'M0-4.5L1.1-1.1L4.5 0L1.1 1.1L0 4.5L-1.1 1.1L-4.5 0L-1.1-1.1z',
  creativity:
    'M0-4.5L1.1-1.5L4.3-1.4L1.8.6L2.6 3.6L0 1.9L-2.6 3.6L-1.8.6L-4.3-1.4L-1.1-1.5z',
  learning: 'M0-4L3 0L0 4L-3 0z',
  skills: 'M0-3.8L3.5 2.5L-3.5 2.5z',
  nature:
    'M0-4.5L1.2-2L3.9-2.2L2.3 0L3.9 2.2L1.2 2L0 4.5L-1.2 2L-3.9 2.2L-2.3 0L-3.9-2.2L-1.2-2z',
  home: 'M-2.6-2.6h5.2v5.2h-5.2z',
  social:
    'M0-3.8a3.8 3.8 0 1 1 0 7.6a3.8 3.8 0 1 1 0-7.6zM0-1.8a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 1 0 0-3.6z',
  career: 'M-1.1-4h2.2v2.9h2.9v2.2h-2.9v2.9h-2.2v-2.9h-2.9v-2.2h2.9z',
  other: 'M0-1.8a1.8 1.8 0 1 1 0 3.6a1.8 1.8 0 1 1 0-3.6z',
}

export interface Point {
  x: number
  y: number
}

export interface Constellation {
  /** Nothing for stars whose area is no longer known. */
  area: AreaId | undefined
  label: string
  shape: string
  className: string
  centre: Point
  /** In the order they appeared. */
  stars: Point[]
  /** Faint lines, each from a star to the nearest one before it. */
  lines: { from: Point; to: Point }[]
}

export interface Sky {
  width: number
  height: number
  constellations: Constellation[]
  description: string
}

// Two steps of an even, never repeating scatter (the R2 sequence).
const TURN_STEP = 0.7548776662
const REACH_STEP = 0.5698402909

function round(value: number): number {
  return Math.round(value * 10) / 10
}

/**
 * Where the nth star of an area goes. It depends on nothing but the two numbers, so a star never
 * moves once it is there (FR-7.b) and the same data always draws the same sky (FR-7.c).
 */
function place(centre: Point, cell: number, nth: number): Point {
  const angle = cell + 2 * Math.PI * ((nth * TURN_STEP) % 1)
  const reach = CELL_RADIUS * Math.sqrt((0.1 + nth * REACH_STEP) % 1)
  return {
    x: round(centre.x + reach * Math.cos(angle)),
    y: round(centre.y + reach * Math.sin(angle)),
  }
}

function join(stars: readonly Point[]): Constellation['lines'] {
  return stars.slice(1).map((to, index) => {
    const distance = (star: Point) => Math.hypot(star.x - to.x, star.y - to.y)
    const from = stars
      .slice(0, index + 1)
      .reduce((best, star) => (distance(star) < distance(best) ? star : best))
    return { from, to }
  })
}

function plural(count: number, word: string): string {
  return `${String(count)} ${word}${count === 1 ? '' : 's'}`
}

/** The sky for the areas of the things tried, one entry for each try (FR-7). */
export function drawSky(tried: readonly (AreaId | undefined)[]): Sky {
  const places = [...AREAS, { id: undefined, label: 'Other' }]
  const constellations = places.flatMap(({ id, label }, cell) => {
    const count = tried.filter((area) => area === id).length
    if (count === 0) return []
    const centre = {
      x: CELL * (cell % COLUMNS) + CELL / 2,
      y: CELL * Math.floor(cell / COLUMNS) + CELL / 2,
    }
    const stars = Array.from({ length: count }, (_, nth) =>
      place(centre, cell, nth),
    )
    return [
      {
        area: id,
        label,
        shape: SHAPES[id ?? 'other'],
        className: `star-${id ?? 'other'}`,
        centre,
        stars,
        lines: join(stars),
      },
    ]
  })

  // The nine areas make three rows. A star of no known area adds a row below them.
  const rows = tried.includes(undefined) ? 4 : 3
  return {
    width: CELL * COLUMNS,
    height: CELL * rows,
    constellations,
    description:
      tried.length === 0
        ? 'A quiet night sky. Each idea you try adds a star.'
        : `${plural(tried.length, 'star')} in ${plural(constellations.length, 'constellation')}`,
  }
}
