import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import { db } from '../data/db.ts'
import { getSetting, setSetting } from '../data/settings.ts'
import { resetDb } from '../test/resetDb.ts'
import { BackupHint } from './BackupHint.tsx'
import { backupHintDue } from './backupHintRule.ts'

// Local times, so the day arithmetic is the device's own (FR-3.a).
const NOW = new Date(2026, 11, 18, 9, 0)
const daysAgo = (days: number) =>
  new Date(2026, 11, 18 - days, 20, 0).toISOString()

/** Lets the component's reads and writes settle before looking for what is not there. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 50))

describe('when the backup hint is due (FR-10.e)', () => {
  it('FR-10.e is due once the last backup is 30 days old', () => {
    expect(backupHintDue({ now: NOW, lastBackupAt: daysAgo(30) })).toBe(true)
    expect(backupHintDue({ now: NOW, lastBackupAt: daysAgo(45) })).toBe(true)
  })

  it('FR-10.e is not due while a backup was made in the last 30 days', () => {
    expect(backupHintDue({ now: NOW, lastBackupAt: daysAgo(29) })).toBe(false)
    expect(backupHintDue({ now: NOW, lastBackupAt: daysAgo(0) })).toBe(false)
  })

  it('FR-10.e with no backup yet, counts the 30 days from the first day the app was opened', () => {
    expect(backupHintDue({ now: NOW, firstOpenedDay: '2026-11-18' })).toBe(true)
    expect(backupHintDue({ now: NOW, firstOpenedDay: '2026-11-19' })).toBe(
      false,
    )
    expect(backupHintDue({ now: NOW })).toBe(false)
  })

  it('FR-10.e appears at most once a week', () => {
    const lastBackupAt = daysAgo(60)

    expect(
      backupHintDue({ now: NOW, lastBackupAt, hintShownAt: daysAgo(6) }),
    ).toBe(false)
    expect(
      backupHintDue({ now: NOW, lastBackupAt, hintShownAt: daysAgo(0) }),
    ).toBe(false)
    expect(
      backupHintDue({ now: NOW, lastBackupAt, hintShownAt: daysAgo(7) }),
    ).toBe(true)
  })

  it('treats a stored date it cannot read as no date', () => {
    expect(backupHintDue({ now: NOW, lastBackupAt: 'soon' })).toBe(false)
    expect(
      backupHintDue({
        now: NOW,
        lastBackupAt: daysAgo(40),
        hintShownAt: 'soon',
      }),
    ).toBe(true)
  })
})

describe('the backup hint on Today (FR-10.e)', () => {
  beforeEach(resetDb)

  const getNow = () => NOW

  function hint() {
    return screen.queryByRole('region', { name: 'A backup' })
  }

  it('FR-10.e shows a gentle hint with a way to Settings, in calm words, and notes when it was shown', async () => {
    await setSetting('lastBackupAt', daysAgo(31))

    render(<BackupHint getNow={getNow} />)

    const region = await screen.findByRole('region', { name: 'A backup' })
    expect(
      screen.getByRole('link', { name: 'Export a backup in Settings' }),
    ).toHaveAttribute('href', '#/settings')
    expect(findBannedWords(region.textContent)).toEqual([])
    // No count of days, nothing that measures what was not done (NFR-6).
    expect(region.textContent).not.toMatch(/\d/)
    await settle()
    expect(await getSetting('backupHintShownAt')).toBe(NOW.toISOString())
  })

  it('FR-10.e can be dismissed', async () => {
    const user = userEvent.setup()
    await setSetting('lastBackupAt', daysAgo(31))
    render(<BackupHint getNow={getNow} />)
    await screen.findByRole('region', { name: 'A backup' })

    await user.click(screen.getByRole('button', { name: 'Close the note' }))

    expect(hint()).not.toBeInTheDocument()
  })

  it('FR-10.e does not come back on the next open in the same week', async () => {
    await setSetting('lastBackupAt', daysAgo(31))
    const first = render(<BackupHint getNow={getNow} />)
    await screen.findByRole('region', { name: 'A backup' })
    await settle()
    first.unmount()

    render(<BackupHint getNow={getNow} />)
    await settle()

    expect(hint()).not.toBeInTheDocument()
  })

  it('FR-10.e stays away while a recent backup exists', async () => {
    await setSetting('lastBackupAt', daysAgo(3))

    render(<BackupHint getNow={getNow} />)
    await settle()

    expect(hint()).not.toBeInTheDocument()
    expect(await getSetting('backupHintShownAt')).toBeUndefined()
  })

  it('FR-10.e with no backup yet, shows once the first open is 30 days back', async () => {
    await db.openedDays.bulkPut([{ day: '2026-11-10' }, { day: '2026-12-17' }])

    render(<BackupHint getNow={getNow} />)

    expect(
      await screen.findByRole('region', { name: 'A backup' }),
    ).toBeInTheDocument()
  })
})
