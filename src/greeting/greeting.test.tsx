import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.tsx'
import { findBannedWords } from '../content/bannedWords.ts'
import { db } from '../data/db.ts'
import { setSetting } from '../data/settings.ts'
import { addDays } from '../engine/days.ts'
import { resetDb } from '../test/resetDb.ts'
import { GREETINGS, greetingFor, partOfDay } from './lines.ts'

const PARTS = ['morning', 'afternoon', 'evening'] as const
const ALL_TEXTS = Object.values(GREETINGS).flat()

beforeEach(async () => {
  await resetDb()
  await setSetting('interviewOffer', 'skipped')
})

afterEach(() => {
  vi.useRealTimers()
  window.location.hash = ''
})

function shownText(): string {
  return screen.getByTestId('greeting').textContent
}

async function greetingShownAt(moment: string): Promise<string> {
  vi.setSystemTime(new Date(moment))
  const { unmount } = render(<App updated={false} />)
  let text = ''
  await vi.waitFor(() => {
    text = shownText()
    expect(text).not.toBe('')
  })
  unmount()
  return text
}

describe('Gentle greeting (FR-8)', () => {
  it('FR-8.a follows morning, afternoon and evening by the device clock', () => {
    const at = (time: string) => partOfDay(new Date(`2026-12-10T${time}`))

    expect(at('05:00')).toBe('morning')
    expect(at('11:59')).toBe('morning')
    expect(at('12:00')).toBe('afternoon')
    expect(at('17:59')).toBe('afternoon')
    expect(at('18:00')).toBe('evening')
    expect(at('23:59')).toBe('evening')
    // Just after midnight it is still the night before, not morning.
    expect(at('00:05')).toBe('evening')
    expect(at('04:59')).toBe('evening')
  })

  it('FR-8.a has different words for each time of day and for a welcome back', () => {
    expect(new Set(ALL_TEXTS).size).toBe(ALL_TEXTS.length)
  })

  it('FR-8.a is not the same on two days in a row, whatever the times', () => {
    let day = '2026-01-01'
    for (let i = 0; i < 400; i += 1) {
      const next = addDays(day, 1)
      for (const part of PARTS) {
        for (const back of [false, true]) {
          const before = greetingFor(day, part, back)
          for (const nextPart of PARTS) {
            expect(greetingFor(next, nextPart, false)).not.toBe(before)
          }
        }
      }
      day = next
    }
  })

  it('FR-8.a shows the greeting for the time of day on Today', async () => {
    expect(GREETINGS.morning).toContain(
      await greetingShownAt('2026-12-10T08:00:00'),
    )
    expect(GREETINGS.afternoon).toContain(
      await greetingShownAt('2026-12-10T14:00:00'),
    )
    expect(GREETINGS.evening).toContain(
      await greetingShownAt('2026-12-10T20:00:00'),
    )
  })

  it('FR-8.a moves to the next greeting while the app is left open', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    vi.setSystemTime(new Date('2026-12-10T11:59:30'))
    render(<App updated={false} />)
    await vi.waitFor(() => {
      expect(GREETINGS.morning).toContain(shownText())
    })

    act(() => {
      vi.advanceTimersByTime(60_000)
    })

    expect(GREETINGS.afternoon).toContain(shownText())
  })

  it('FR-8.b gives a plain welcome back after a gap of any length', async () => {
    for (const last of ['2026-12-08', '2026-11-01', '2024-01-01']) {
      await db.openedDays.clear()
      await db.openedDays.put({ day: last })

      const text = await greetingShownAt('2026-12-10T08:00:00')

      expect(GREETINGS.back, last).toContain(text)
    }
  })

  it('FR-8.b keeps the welcome back for the rest of that day', async () => {
    await db.openedDays.put({ day: '2026-12-01' })
    const first = await greetingShownAt('2026-12-10T08:00:00')

    expect(await greetingShownAt('2026-12-10T20:00:00')).toBe(first)
  })

  it('FR-8.b does not welcome back after yesterday or on the first ever open', async () => {
    const first = await greetingShownAt('2026-12-10T08:00:00')
    expect(GREETINGS.morning).toContain(first)

    const nextDay = await greetingShownAt('2026-12-11T08:00:00')
    expect(GREETINGS.morning).toContain(nextDay)
    expect(nextDay).not.toBe(first)
  })

  it('FR-8.b names no number of days and uses calm words only', () => {
    for (const text of ALL_TEXTS) {
      expect(text).not.toMatch(/\d|\bdays?\b.*\b(ago|away)\b|since|catch/i)
      expect(findBannedWords(text)).toEqual([])
    }
  })

  it('FR-8.b still greets when the opened days cannot be read', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const where = vi.spyOn(db.openedDays, 'where').mockImplementation(() => {
      throw new Error('no disk')
    })

    const text = await greetingShownAt('2026-12-10T08:00:00')

    expect(GREETINGS.morning).toContain(text)
    expect(error).toHaveBeenCalled()
    where.mockRestore()
    error.mockRestore()
  })

  it('FR-8.c asks for no notifications anywhere in the code', () => {
    const sources = import.meta.glob<string>(
      ['../**/*.{ts,tsx}', '!../**/*.test.*', '!../test/**'],
      { query: '?raw', import: 'default', eager: true },
    )

    expect(Object.keys(sources).length).toBeGreaterThan(20)
    for (const [path, source] of Object.entries(sources)) {
      expect(source, path).not.toMatch(
        /\bNotification\b|showNotification|requestPermission|pushManager/,
      )
    }
  })
})
