import { useEffect, useRef, useState } from 'react'
import { getSetting } from './data/settings.ts'
import { Greeting } from './greeting/Greeting.tsx'
import { useLanguage } from './i18n/context.ts'
import { LanguageSection } from './i18n/LanguageSection.tsx'
import { IdeasPage } from './ideas/IdeasPage.tsx'
import { InterviewPage } from './interview/InterviewPage.tsx'
import { InterviewSection } from './interview/InterviewSection.tsx'
import { JourneyPage } from './journey/JourneyPage.tsx'
import {
  INTERVIEW_PLACE,
  PLACES,
  hrefFor,
  placeFromHash,
  useCurrentPlace,
} from './shell/places.ts'
import { TasksPage } from './tasks/TasksPage.tsx'
import { BackupHint } from './shell/BackupHint.tsx'
import { BackupSection } from './shell/BackupSection.tsx'
import { CrashScreen } from './shell/CrashScreen.tsx'
import { ErrorBoundary } from './shell/ErrorBoundary.tsx'
import { StorageNote } from './shell/StorageNote.tsx'
import { TodayPage } from './today/TodayPage.tsx'
import { useDayKey } from './today/useDayKey.ts'

interface AppProps {
  /** True on the first open of a newer build (NFR-1.c). */
  updated: boolean
}

function App({ updated }: AppProps) {
  const place = useCurrentPlace()
  // At the app level, so an open that lands on any place is noted (D-23).
  const day = useDayKey()
  const [showUpdateNote, setShowUpdateNote] = useState(updated)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const shownPlaceId = useRef(place.id)
  const t = useLanguage().language.messages
  const text = t.places[place.id]

  // Until the interview was finished or skipped, an open at Today offers it first (FR-1.a). An install
  // in use before the interview existed is offered it once too (D-21). Replacing the address keeps the
  // phone's back button from returning to it.
  useEffect(() => {
    let current = true
    getSetting('interviewOffer').then(
      (offer) => {
        const atToday = placeFromHash(window.location.hash).id === 'today'
        if (current && offer === undefined && atToday) {
          window.location.replace(hrefFor(INTERVIEW_PLACE))
        }
      },
      (error: unknown) => {
        console.error('Gentle Day: could not read the interview offer.', error)
      },
    )
    return () => {
      current = false
    }
  }, [])

  // Move focus to the new place's heading so screen readers announce it; not on the first render.
  useEffect(() => {
    if (shownPlaceId.current === place.id) return
    shownPlaceId.current = place.id
    headingRef.current?.focus()
  }, [place.id])

  return (
    <div className="shell">
      <header className="shell-header">
        <h1>{t.appName}</h1>
      </header>

      {/* First in the document so the keyboard order matches the computer layout;
          on the phone, CSS moves the places to the bottom. */}
      <nav className="places" aria-label={t.shell.places}>
        <ul>
          {PLACES.map((item) => (
            <li key={item.id}>
              <a
                href={hrefFor(item)}
                aria-current={item.id === place.id ? 'page' : undefined}
              >
                {t.places[item.id].label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {showUpdateNote && (
        <div className="update-note">
          <p role="status">{t.shell.updated}</p>
          <button
            type="button"
            className="quiet-button"
            onClick={() => {
              setShowUpdateNote(false)
            }}
          >
            {t.common.closeNote}
          </button>
        </div>
      )}

      <main className="place" key={place.id}>
        <h2 ref={headingRef} tabIndex={-1}>
          {text.label}
        </h2>
        {/* A page that breaks leaves the other places within reach. */}
        <ErrorBoundary fallback={<CrashScreen />}>
          {place.id === 'today' && <Greeting day={day} />}
          {'intro' in text && <p className="place-intro">{text.intro}</p>}
          {place.id === 'today' && (
            <TodayPage day={day} notice={<BackupHint />} />
          )}
          {place.id === 'ideas' && <IdeasPage />}
          {place.id === 'journey' && <JourneyPage />}
          {place.id === 'interview' && <InterviewPage />}
          {place.id === 'tasks' && <TasksPage day={day} />}
          {place.id === 'settings' && (
            <>
              <LanguageSection />
              <InterviewSection />
              <StorageNote />
              <BackupSection />
            </>
          )}
        </ErrorBoundary>
      </main>
    </div>
  )
}

export default App
