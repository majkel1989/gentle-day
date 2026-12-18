import { useEffect, useId, useState } from 'react'
import { formatDay } from '../content/formatDay.ts'
import { NightSky } from '../sky/NightSky.tsx'
import { deleteReflection, saveReflection } from '../data/journey.ts'
import { useLanguage, useLibrary } from '../i18n/context.ts'
import { LIBRARY } from '../library/index.ts'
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

function DayCard({
  entry,
  onChange,
}: {
  entry: HistoryDay
  onChange: () => Promise<void>
}) {
  const titleId = useId()
  const { day, tried, reflection } = entry
  const { messages: t, locale } = useLanguage().language
  return (
    <li className="card" aria-labelledby={titleId}>
      <h4 id={titleId}>{formatDay(day, locale)}</h4>
      {tried.length > 0 && (
        <ul className="tried-list">
          {tried.map((item) => (
            <li key={item.key}>{item.title}</li>
          ))}
        </ul>
      )}
      {reflection !== undefined && (
        <ReflectionNote
          question={
            questionText(reflection.questionId, t) ?? t.journey.yourWords
          }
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
  const { journey } = useLanguage().language.messages
  return (
    <details className="more-options today-section">
      <summary>{journey.soFar}</summary>
      {ideasInFourWeeks > 0 && (
        <p>{journey.firstWeeks(ideasInFourWeeks, summary.areasInFourWeeks)}</p>
      )}
      {comeBackTo.length > 0 && <p>{journey.moreThanOneWeek(comeBackTo)}</p>}
    </details>
  )
}

/** A calm look back: what was tried, the words kept, and what is saved (FR-9.b, FR-9.c). */
export function JourneyPage() {
  const [journey, setJourney] = useState<Journey | 'not-read' | undefined>()
  const [shown, setShown] = useState(PAGE_SIZE)
  const t = useLanguage().language.messages
  const library = useLibrary(LIBRARY)

  useEffect(() => {
    let current = true
    loadJourney(library, t).then(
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
  }, [library, t])

  async function reload(): Promise<void> {
    try {
      setJourney(await loadJourney(library, t))
    } catch (error) {
      console.error('Gentle Day: could not read the journey.', error)
      setJourney('not-read')
    }
  }

  if (journey === 'not-read') {
    return <p className="today-message">{t.journey.notRead}</p>
  }
  if (journey === undefined) return null
  const { days, saved, summary, stars } = journey

  return (
    <div className="today">
      <section className="today-section" aria-labelledby="sky-heading">
        <h3 id="sky-heading">{t.journey.skyHeading}</h3>
        <NightSky stars={stars} />
      </section>

      <section className="today-section" aria-labelledby="history-heading">
        <h3 id="history-heading">{t.journey.historyHeading}</h3>
        {days.length === 0 ? (
          <p className="quiet-text">{t.journey.empty}</p>
        ) : (
          <ul className="card-list" aria-label={t.journey.days}>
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
            {t.journey.earlier}
          </button>
        )}
      </section>

      {saved.length > 0 && (
        <section className="today-section" aria-labelledby="saved-heading">
          <h3 id="saved-heading">{t.journey.savedHeading}</h3>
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
