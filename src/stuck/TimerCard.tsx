import { useEffect, useRef, useState } from 'react'
import type { FiveMinutes } from '../data/types.ts'
import { useLanguage } from '../i18n/context.ts'
import type { TodayTimer } from '../today/todayData.ts'
import { isJustStarted, secondsLeft, timeText } from './time.ts'

interface TimerCardProps {
  timer: TodayTimer
  busy: boolean
  onStop: (record: FiveMinutes) => void
  onKeepGoing: (record: FiveMinutes) => void
  onDrop: () => void
}

/** The five minutes under way: a visible countdown, then stop or keep going (FR-6.b). */
export function TimerCard({
  timer: { record, title },
  busy,
  onStop,
  onKeepGoing,
  onDrop,
}: TimerCardProps) {
  const [now, setNow] = useState(() => Date.now())
  const headingRef = useRef<HTMLHeadingElement>(null)
  const t = useLanguage().language.messages
  const left = secondsLeft(record.startedAt, now)
  const counting = left > 0 && !record.keepGoing
  const ended = left === 0 && !record.keepGoing

  useEffect(() => {
    if (!counting) return
    // Each tick reads the clock again, so time asleep is counted too.
    const id = setInterval(() => {
      setNow(Date.now())
    }, 1000)
    return () => {
      clearInterval(id)
    }
  }, [counting])

  // A start tapped further down the page brings the timer into view.
  useEffect(() => {
    if (isJustStarted(record.startedAt, Date.now())) headingRef.current?.focus()
  }, [record.startedAt])

  return (
    <section className="timer-card" aria-labelledby="timer-heading">
      <h3 id="timer-heading" ref={headingRef} tabIndex={-1}>
        {t.timer.heading}
      </h3>
      <p>{title}</p>
      {record.keepGoing ? (
        <p>{t.timer.carryOn}</p>
      ) : (
        <p role="timer" className="timer-time">
          {timeText(left)}
        </p>
      )}
      <p role="status">{ended ? t.timer.ended : ''}</p>
      <div className="card-actions">
        {!counting && (
          <button
            type="button"
            className="primary-button"
            disabled={busy}
            onClick={() => {
              onStop(record)
            }}
          >
            {t.timer.stop}
          </button>
        )}
        {ended && (
          <button
            type="button"
            className="quiet-button"
            disabled={busy}
            onClick={() => {
              onKeepGoing(record)
            }}
          >
            {t.timer.keepGoing}
          </button>
        )}
        <button
          type="button"
          className="quiet-button"
          disabled={busy}
          onClick={onDrop}
        >
          {t.timer.notNow}
        </button>
      </div>
    </section>
  )
}
