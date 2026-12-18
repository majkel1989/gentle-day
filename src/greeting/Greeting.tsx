import { useEffect, useState } from 'react'
import { lastOpenedDayBefore } from '../data/journey.ts'
import type { DayKey } from '../data/types.ts'
import { daysBetween } from '../engine/days.ts'
import { useLanguage } from '../i18n/context.ts'
import { useClockValue } from '../today/useClockValue.ts'
import { greetingFor, partOfDay } from './lines.ts'

function currentPart() {
  return partOfDay(new Date())
}

/**
 * A warm line at the top of Today (FR-8). It reads the days the app was opened only to tell a gap from
 * yesterday, and never shows them. The line stays empty until that is known, so it does not change
 * in front of the owner.
 */
export function Greeting({ day }: { day: DayKey }) {
  const part = useClockValue(currentPart)
  const { greetings } = useLanguage().language.messages
  const [gap, setGap] = useState<{ day: DayKey; afterGap: boolean }>()

  useEffect(() => {
    let current = true
    // Only days before today count, so noting today's open (D-23) cannot change the answer.
    lastOpenedDayBefore(day).then(
      (last) => {
        const afterGap = last !== undefined && daysBetween(last, day) > 1
        if (current) setGap({ day, afterGap })
      },
      (error: unknown) => {
        console.error('Gentle Day: could not read the last opened day.', error)
        if (current) setGap({ day, afterGap: false })
      },
    )
    return () => {
      current = false
    }
  }, [day])

  return (
    <p className="greeting" data-testid="greeting">
      {gap?.day === day ? greetingFor(day, part, gap.afterGap, greetings) : ''}
    </p>
  )
}
