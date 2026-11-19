import { useSyncExternalStore } from 'react'

export const PLACES = [
  {
    id: 'today',
    label: 'Today',
    intro: "Today's surprise and a few small things to try will appear here.",
  },
  {
    id: 'ideas',
    label: 'Ideas',
    intro: 'The library of small ideas will appear here.',
  },
  {
    id: 'journey',
    label: 'Journey',
    intro: 'What you try, and your night sky, will appear here.',
  },
  {
    id: 'settings',
    label: 'Settings',
    intro: 'Settings will appear here.',
  },
] as const

export type Place = (typeof PLACES)[number]

const [DEFAULT_PLACE] = PLACES

export function hrefFor(place: Place): string {
  return `#/${place.id}`
}

/** The place named in the address, such as `#/ideas`; Today for anything else. */
export function placeFromHash(hash: string): Place {
  return PLACES.find((place) => hrefFor(place) === hash) ?? DEFAULT_PLACE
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
