import type { Energy } from '../data/types.ts'
import type { AreaId } from './areas.ts'

/**
 * One built-in idea (FR-2.a). The `id` is its identity for ever: the owner's saves, hides, edits and
 * history point at it, so an id is never changed, reused or renumbered, and a new idea takes the next
 * free number in its area.
 */
export interface LibraryIdea {
  id: string
  title: string
  area: AreaId
  /** A rough time, in minutes. */
  minutes: number
  energy: Energy
  /** The smallest way to begin, shown when the owner is stuck. */
  tinyStep: string
  /** What it could lead to. */
  door?: string
}
