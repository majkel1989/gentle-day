import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.tsx'
import { findBannedWords } from '../content/bannedWords.ts'
import type { SaveFile } from '../data/backup.ts'
import { db } from '../data/db.ts'
import { getSetting } from '../data/settings.ts'
import { LanguageContext } from '../i18n/context.ts'
import { POLISH } from '../i18n/languages.ts'
import { resetDb } from '../test/resetDb.ts'
import { CrashScreen } from './CrashScreen.tsx'
import { ErrorBoundary } from './ErrorBoundary.tsx'

const HEADING = 'This page could not be shown just now'

function Broken(): never {
  throw new Error('a page that cannot be drawn')
}

beforeEach(async () => {
  await resetDb()
  // React reports the error a boundary caught; the tests cause it on purpose.
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.restoreAllMocks()
  window.location.hash = ''
})

describe('a page that cannot be drawn (NFR-5.d)', () => {
  it('NFR-5.d shows calm words in place of the page, and leaves a working page alone', () => {
    const { unmount } = render(
      <ErrorBoundary fallback={<CrashScreen />}>
        <p>A working page</p>
      </ErrorBoundary>,
    )
    expect(screen.getByText('A working page')).toBeInTheDocument()
    expect(screen.queryByText(HEADING)).not.toBeInTheDocument()
    unmount()

    render(
      <ErrorBoundary fallback={<CrashScreen />}>
        <Broken />
      </ErrorBoundary>,
    )
    const region = screen.getByRole('region', { name: HEADING })
    expect(findBannedWords(region.textContent)).toEqual([])
  })

  it('NFR-5.d keeps the other places within reach when one page breaks', async () => {
    const user = userEvent.setup()
    // A damaged date, which a restored file can hold because only its shape is checked (D-35).
    await db.tasks.add({
      title: 'Water the plants',
      schedule: { kind: 'once', day: 'soon' },
      paused: false,
    })
    window.location.hash = '#/tasks'
    render(<App updated={false} />)
    await screen.findByRole('region', { name: HEADING })

    await user.click(screen.getByRole('link', { name: 'Settings' }))

    expect(
      await screen.findByRole('heading', { name: 'Storage' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(HEADING)).not.toBeInTheDocument()
  })

  it('NFR-5.d exports every row, the damaged one too, and says so', async () => {
    const user = userEvent.setup()
    const saveFile = vi.fn<SaveFile>()
    await db.tasks.add({
      title: 'Water the plants',
      schedule: { kind: 'once', day: 'soon' },
      paused: false,
    })
    render(<CrashScreen saveFile={saveFile} />)

    await user.click(screen.getByRole('button', { name: 'Export a backup' }))

    expect(await screen.findByText('The backup is saved.')).toBeInTheDocument()
    const [name, text] = saveFile.mock.calls[0] ?? []
    expect(name).toMatch(/^gentle-day-backup-\d{4}-\d{2}-\d{2}\.json$/)
    expect(text).toContain('"day": "soon"')
    expect(await getSetting('lastBackupAt')).toBeDefined()
  })

  it('NFR-5.d says calmly when the backup could not be saved, and can be tried again', async () => {
    const user = userEvent.setup()
    const saveFile = vi
      .fn<SaveFile>()
      .mockRejectedValueOnce(new Error('no room'))
    render(<CrashScreen saveFile={saveFile} />)
    const button = screen.getByRole('button', { name: 'Export a backup' })

    await user.click(button)
    expect(
      await screen.findByText(
        'The backup could not be saved this time. Your data is unchanged.',
      ),
    ).toBeInTheDocument()

    await user.click(button)
    expect(await screen.findByText('The backup is saved.')).toBeInTheDocument()
  })

  it('NFR-5.d reloads on request', async () => {
    const user = userEvent.setup()
    const reload = vi.fn()
    render(<CrashScreen reload={reload} />)

    await user.click(screen.getByRole('button', { name: 'Reload' }))

    expect(reload).toHaveBeenCalledOnce()
  })

  it('NFR-5.d, FR-11.c speaks Polish when the app does', () => {
    render(
      <LanguageContext
        value={{
          language: POLISH,
          offered: [POLISH],
          choose: () => Promise.resolve(),
          reload: () => Promise.resolve(),
        }}
      >
        <CrashScreen />
      </LanguageContext>,
    )

    expect(
      screen.getByRole('region', {
        name: 'Nie da się teraz pokazać tej strony',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Wczytaj ponownie' }),
    ).toBeInTheDocument()
  })
})
