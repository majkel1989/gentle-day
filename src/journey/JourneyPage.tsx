import { useEffect, useId, useState } from 'react'
import { formatDay } from '../content/formatDay.ts'
import { NightSky } from '../sky/NightSky.tsx'
import { deleteReflection, saveReflection } from '../data/journey.ts'
import {
  loadJourney,
  type HistoryDay,
  type Journey,
  type JourneySummary,
} from './journeyData.ts'
import { questionText } from './questions.ts'
import { ReflectionNote } from './ReflectionNote.tsx'

/** How many days are shown at a time. */
const PAGE_SIZE = 14

const TEXT = {
  notRead:
    'Your journey could not be read just now. Your data is unchanged. Opening the app again may help.',
  empty:
    'Nothing here yet. What you try, and any words you keep, will show here.',
} as const

function DayCard({
  entry,
  onChange,
}: {
  entry: HistoryDay
  onChange: () => Promise<void>
}) {
  const titleId = useId()
  const { day, tried, reflection } = entry
  return (
    <li className="card" aria-labelledby={titleId}>
      <h4 id={titleId}>{formatDay(day)}</h4>
      {tried.length > 0 && (
        <ul className="tried-list">
          {tried.map((item) => (
            <li key={item.key}>{item.title}</li>
          ))}
        </ul>
      )}
      {reflection !== undefined && (
        <ReflectionNote
          question={questionText(reflection.questionId) ?? 'Your words'}
          text={reflection.text}
          onSave={async (text) => {
            await saveReflection(day, reflection.questionId, text)
            await onChange()
          }}
          onDelete={async () => {
            await deleteReflection(day)
            await onChange()
          }}
        />
      )}
    </li>
  )
}

/** What was tried, in plain words, seen only when asked for, with no target beside them (A-6). */
function Summary({ summary }: { summary: JourneySummary }) {
  const { ideasInFourWeeks, comeBackTo } = summary
  return (
    <details className="more-options today-section">
      <summary>Your journey so far</summary>
      {ideasInFourWeeks > 0 && (
        <p>{`Different ideas tried in the first four weeks: ${String(ideasInFourWeeks)}. Areas: ${String(summary.areasInFourWeeks)}.`}</p>
      )}
      {comeBackTo.length > 0 && (
        <p>{`Tried in more than one week: ${comeBackTo.join(', ')}.`}</p>
      )}
    </details>
  )
}

/** A calm look back: what was tried, the words kept, and what is saved (FR-9.b, FR-9.c). */
export function JourneyPage() {
  const [journey, setJourney] = useState<Journey | 'not-read' | undefined>()
  const [shown, setShown] = useState(PAGE_SIZE)

  useEffect(() => {
    let current = true
    loadJourney().then(
      (data) => {
        if (current) setJourney(data)
      },
      (error: unknown) => {
        console.error('Gentle Day: could not read the journey.', error)
        if (current) setJourney('not-read')
      },
    )
    return () => {
      current = false
    }
  }, [])

  async function reload(): Promise<void> {
    try {
      setJourney(await loadJourney())
    } catch (error) {
      console.error('Gentle Day: could not read the journey.', error)
      setJourney('not-read')
    }
  }

  if (journey === 'not-read') {
    return <p className="today-message">{TEXT.notRead}</p>
  }
  if (journey === undefined) return null
  const { days, saved, summary, stars } = journey

  return (
    <div className="today">
      <section className="today-section" aria-labelledby="sky-heading">
        <h3 id="sky-heading">Your sky</h3>
        <NightSky stars={stars} />
      </section>

      <section className="today-section" aria-labelledby="history-heading">
        <h3 id="history-heading">Looking back</h3>
        {days.length === 0 ? (
          <p className="quiet-text">{TEXT.empty}</p>
        ) : (
          <ul className="card-list" aria-label="Days">
            {days.slice(0, shown).map((entry) => (
              <DayCard key={entry.day} entry={entry} onChange={reload} />
            ))}
          </ul>
        )}
        {days.length > shown && (
          <button
            type="button"
            className="quiet-button"
            onClick={() => {
              setShown(shown + PAGE_SIZE)
            }}
          >
            Show earlier days
          </button>
        )}
      </section>

      {saved.length > 0 && (
        <section className="today-section" aria-labelledby="saved-heading">
          <h3 id="saved-heading">Saved for later</h3>
          <ul className="tried-list">
            {saved.map((title, index) => (
              // Two ideas may share a name (D-31).
              <li key={`${String(index)}:${title}`}>{title}</li>
            ))}
          </ul>
        </section>
      )}

      {summary !== undefined && <Summary summary={summary} />}
    </div>
  )
}
