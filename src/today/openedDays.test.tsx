import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.tsx'
import { db } from '../data/db.ts'
import { listOpenedDays } from '../data/journey.ts'
import { setSetting } from '../data/settings.ts'
import { resetDb } from '../test/resetDb.ts'

// Midday, so the day is the same in every time zone the tests may run in.
const FIRST_DAY = new Date('2026-12-10T12:00:00')
const NEXT_DAY = new Date('2026-12-11T09:00:00')

let visibility: DocumentVisibilityState = 'visible'

function setVisibility(state: DocumentVisibilityState): void {
  visibility = state
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
}

beforeEach(async () => {
  await resetDb()
  // These tests are about Today; the first-open interview offer is tested in App.test.tsx.
  await setSetting('interviewOffer', 'skipped')
  visibility = 'visible'
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => visibility,
  })
  vi.setSystemTime(FIRST_DAY)
})

afterEach(() => {
  vi.useRealTimers()
  Reflect.deleteProperty(document, 'visibilityState')
  window.location.hash = ''
})

async function surpriseShown(): Promise<void> {
  await screen.findByRole('region', { name: "Today's surprise" })
}

describe('Recording the days the app is opened (G-1, D-23)', () => {
  it('records today when the app starts while visible', async () => {
    render(<App updated={false} />)

    await vi.waitFor(async () => {
      expect(await listOpenedDays()).toEqual(['2026-12-10'])
    })
  })

  it('adds nothing on a second start the same day', async () => {
    const { unmount } = render(<App updated={false} />)
    await vi.waitFor(async () => {
      expect(await listOpenedDays()).toEqual(['2026-12-10'])
    })
    unmount()

    render(<App updated={false} />)
    await surpriseShown()

    expect(await listOpenedDays()).toEqual(['2026-12-10'])
  })

  it('records the new day when the app comes back to the front on a new day, and shows that day', async () => {
    render(<App updated={false} />)
    await vi.waitFor(async () => {
      expect(await listOpenedDays()).toEqual(['2026-12-10'])
    })
    expect(screen.getByText('Thursday 10 December')).toBeInTheDocument()

    setVisibility('hidden')
    vi.setSystemTime(NEXT_DAY)
    setVisibility('visible')

    await vi.waitFor(async () => {
      expect(await listOpenedDays()).toEqual(['2026-12-10', '2026-12-11'])
    })
    expect(await screen.findByText('Friday 11 December')).toBeInTheDocument()
  })

  it('records nothing while the app starts in the background, and the day once it is in front', async () => {
    visibility = 'hidden'
    render(<App updated={false} />)
    await surpriseShown()
    expect(await listOpenedDays()).toEqual([])

    setVisibility('visible')

    await vi.waitFor(async () => {
      expect(await listOpenedDays()).toEqual(['2026-12-10'])
    })
  })

  it('records the day when the app starts on a place other than Today', async () => {
    window.location.hash = '#/journey'

    render(<App updated={false} />)

    expect(
      screen.getByRole('heading', { level: 2, name: 'Journey' }),
    ).toBeInTheDocument()
    await vi.waitFor(async () => {
      expect(await listOpenedDays()).toEqual(['2026-12-10'])
    })
  })

  it('keeps the screen working and shows nothing when the day cannot be written', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const put = vi
      .spyOn(db.openedDays, 'put')
      .mockRejectedValue(new Error('disk full'))

    render(<App updated={false} />)
    await surpriseShown()

    await vi.waitFor(() => {
      expect(put).toHaveBeenCalled()
      expect(error).toHaveBeenCalled()
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/opened|could not/i)
    put.mockRestore()
  })

  it('never shows the opened days on screen', async () => {
    await db.openedDays.bulkPut([{ day: '2026-12-01' }, { day: '2026-12-02' }])

    for (const hash of ['', '#/ideas', '#/journey', '#/settings']) {
      window.location.hash = hash
      const { unmount } = render(<App updated={false} />)
      await vi.waitFor(async () => {
        expect(await listOpenedDays()).toContain('2026-12-10')
      })
      expect(document.body.textContent).not.toMatch(/\b[12] December/)
      unmount()
    }
  })
})
