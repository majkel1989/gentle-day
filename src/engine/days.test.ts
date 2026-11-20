import { afterEach, describe, expect, it, vi } from 'vitest'
import { addDays, dayKeyOf, daysBetween } from './days.ts'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('calendar days', () => {
  it('FR-3.a gives every moment of one local day the same key', () => {
    expect(dayKeyOf(new Date(2026, 10, 20, 0, 0, 0))).toBe('2026-11-20')
    expect(dayKeyOf(new Date(2026, 10, 20, 12, 30))).toBe('2026-11-20')
    expect(dayKeyOf(new Date(2026, 10, 20, 23, 59, 59))).toBe('2026-11-20')
  })

  it('FR-3.a moves to the next key when the clock crosses midnight', () => {
    const beforeMidnight = new Date(2026, 11, 31, 23, 59, 59)
    const afterMidnight = new Date(beforeMidnight.getTime() + 2000)

    expect(dayKeyOf(beforeMidnight)).toBe('2026-12-31')
    expect(dayKeyOf(afterMidnight)).toBe('2027-01-01')
  })

  it("FR-3.a uses the phone's time zone, not UTC", () => {
    const moment = new Date('2026-11-20T12:30:00Z')

    vi.stubEnv('TZ', 'Pacific/Auckland')
    expect(dayKeyOf(moment)).toBe('2026-11-21')
    vi.stubEnv('TZ', 'America/Los_Angeles')
    expect(dayKeyOf(moment)).toBe('2026-11-20')
  })

  it('counts whole days between keys, across months, years and clock changes', () => {
    expect(daysBetween('2026-11-20', '2026-11-20')).toBe(0)
    expect(daysBetween('2026-11-20', '2026-11-21')).toBe(1)
    expect(daysBetween('2026-11-21', '2026-11-20')).toBe(-1)
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1)
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2)
    // Spans the daylight-saving change in Europe.
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
  })

  it('adds days forwards and backwards', () => {
    expect(addDays('2026-11-20', 1)).toBe('2026-11-21')
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31')
    expect(addDays('2026-11-20', 365)).toBe('2027-11-20')
  })
})
