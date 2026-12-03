import { useEffect, useState } from 'react'
import { recordOpenedDay } from '../data/journey.ts'
import type { DayKey } from '../data/types.ts'
import { dayKeyOf } from '../engine/days.ts'

/** How often an open app looks at the clock, so it moves to the new day after midnight (FR-3.a). */
const CLOCK_CHECK_MS = 60_000

function today(): DayKey {
  return dayKeyOf(new Date())
}

/**
 * Today's day key, read again whenever the app comes back to the front and once a minute, so a new day
 * brings a new surprise while the app is open (FR-3.a, D-17). The same place quietly notes each day the
 * app is seen, for the goal measures (G-1, D-23): on start while visible and on each return to the front,
 * once per day. A failed write is logged for developers and never shown.
 */
export function useDayKey(): DayKey {
  const [day, setDay] = useState(today)

  useEffect(() => {
    let recorded: DayKey | undefined

    function lookAtTheClock(): void {
      const current = today()
      setDay(current)
      if (document.visibilityState !== 'visible' || current === recorded) {
        return
      }
      recorded = current
      recordOpenedDay(current).catch((error: unknown) => {
        // Try again on the next return to the front.
        if (recorded === current) recorded = undefined
        console.error(
          'Gentle Day: could not note the day the app was opened.',
          error,
        )
      })
    }

    function onVisibilityChange(): void {
      if (document.visibilityState === 'visible') lookAtTheClock()
    }

    lookAtTheClock()
    document.addEventListener('visibilitychange', onVisibilityChange)
    const timer = window.setInterval(lookAtTheClock, CLOCK_CHECK_MS)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.clearInterval(timer)
    }
  }, [])

  return day
}
