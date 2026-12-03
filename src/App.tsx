import { useEffect, useRef, useState } from 'react'
import { PLACES, hrefFor, useCurrentPlace } from './shell/places.ts'
import { BackupSection } from './shell/BackupSection.tsx'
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

  // Move focus to the new place's heading so screen readers announce it; not on the first render.
  useEffect(() => {
    if (shownPlaceId.current === place.id) return
    shownPlaceId.current = place.id
    headingRef.current?.focus()
  }, [place.id])

  return (
    <div className="shell">
      <header className="shell-header">
        <h1>Gentle Day</h1>
      </header>

      {/* First in the document so the keyboard order matches the computer layout;
          on the phone, CSS moves the places to the bottom. */}
      <nav className="places" aria-label="Places">
        <ul>
          {PLACES.map((item) => (
            <li key={item.id}>
              <a
                href={hrefFor(item)}
                aria-current={item.id === place.id ? 'page' : undefined}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {showUpdateNote && (
        <div className="update-note">
          <p role="status">
            Gentle Day was updated. Everything you saved is still here.
          </p>
          <button
            type="button"
            className="quiet-button"
            onClick={() => {
              setShowUpdateNote(false)
            }}
          >
            Close the note
          </button>
        </div>
      )}

      <main className="place" key={place.id}>
        <h2 ref={headingRef} tabIndex={-1}>
          {place.label}
        </h2>
        <p className="place-intro">{place.intro}</p>
        {place.id === 'today' && <TodayPage day={day} />}
        {place.id === 'settings' && (
          <>
            <StorageNote />
            <BackupSection />
          </>
        )}
      </main>
    </div>
  )
}

export default App
