import { useSyncExternalStore } from 'react'

export const PLACES = [
  {
    id: 'today',
    label: 'Today',
    intro: 'A surprise, a few ideas, and room for up to three small things.',
  },
  {
    id: 'ideas',
    label: 'Ideas',
    intro: 'Small ideas to browse, keep, change or add to.',
  },
  {
    id: 'journey',
    label: 'Journey',
    intro:
      'A calm look back at what you tried. Your night sky will join it later.',
  },
  {
    id: 'settings',
    label: 'Settings',
    intro: 'Settings will appear here.',
  },
] as const

/** The optional interview (FR-1): reached by its address, from the first open and from Settings, not from the bar. */
export const INTERVIEW_PLACE = {
  id: 'interview',
  label: 'A few questions',
  intro:
    'All optional. Your answers help the ideas fit you, and you can change them any time in Settings.',
} as const

/** Own tasks and routines (FR-5): reached from Today, not from the bar. */
export const TASKS_PLACE = {
  id: 'tasks',
  label: 'Your own things',
  intro:
    'One-off tasks and small routines. On their day, Today offers them to you.',
} as const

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
