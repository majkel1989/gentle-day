import { useSyncExternalStore } from 'react'

/** The places in the bar. Their words are in the message catalogs. */
export const PLACES = [
  { id: 'today' },
  { id: 'ideas' },
  { id: 'journey' },
  { id: 'settings' },
] as const

/** The optional interview (FR-1): reached by its address, from the first open and from Settings, not from the bar. */
export const INTERVIEW_PLACE = { id: 'interview' } as const

/** Own tasks and routines (FR-5): reached from Today, not from the bar. */
export const TASKS_PLACE = { id: 'tasks' } as const

export type Place =
  (typeof PLACES)[number] | typeof INTERVIEW_PLACE | typeof TASKS_PLACE

const [DEFAULT_PLACE] = PLACES

export function hrefFor(place: Place): string {
  return `#/${place.id}`
}

/** The place named in the address, such as `#/ideas`; Today for anything else. */
export function placeFromHash(hash: string): Place {
  return (
    [...PLACES, INTERVIEW_PLACE, TASKS_PLACE].find(
      (place) => hrefFor(place) === hash,
    ) ?? DEFAULT_PLACE
  )
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => {
    window.removeEventListener('hashchange', onChange)
  }
}

function readHash(): string {
  return window.location.hash
}

/**
 * The current place, kept in the address hash so the phone's back button moves between places
 * and a reload stays where it was.
 */
export function useCurrentPlace(): Place {
  return placeFromHash(useSyncExternalStore(subscribe, readHash))
}
