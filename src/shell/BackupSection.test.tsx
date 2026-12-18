import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import { safetyBackupFileName } from '../data/backupImport.ts'
import { db } from '../data/db.ts'
import { setSetting } from '../data/settings.ts'
import { dayKeyOf } from '../engine/days.ts'
import { BACKUP_FORMAT_1_SAMPLE } from '../test/backupFormat1Sample.ts'
import { resetDb } from '../test/resetDb.ts'
import { sampleRowsOf } from '../test/sampleRows.ts'
import { BackupSection } from './BackupSection.tsx'

beforeEach(resetDb)

function sectionText(): string {
  return screen.getByRole('region', { name: 'Backup' }).textContent
}

describe('Backup in Settings', () => {
  it('FR-10.a says plainly that no backup has been made yet, in calm words (NFR-6.a)', async () => {
    render(<BackupSection saveFile={vi.fn()} />)

    expect(
      await screen.findByText('No backup has been made yet.'),
    ).toBeInTheDocument()
    expect(findBannedWords(sectionText())).toEqual([])
  })

  it('FR-10.a shows the date of the last backup that was made earlier', async () => {
    await setSetting('lastBackupAt', '2026-12-01T12:00:00.000Z')

    render(<BackupSection saveFile={vi.fn()} />)

    expect(
      await screen.findByText('Last backup: 1 December 2026'),
    ).toBeInTheDocument()
  })

  it('FR-10.a exporting saves the file and the line shows the new date, in calm words (NFR-6.a)', async () => {
    const user = userEvent.setup()
    const saveFile = vi.fn()
    render(<BackupSection saveFile={saveFile} />)
    await screen.findByText('No backup has been made yet.')

    await user.click(screen.getByRole('button', { name: 'Export a backup' }))

    const today = new Date().toLocaleDateString('en-GB', { dateStyle: 'long' })
    expect(await screen.findByText(`Last backup: ${today}`)).toBeInTheDocument()
    expect(saveFile).toHaveBeenCalledTimes(1)
    expect(findBannedWords(sectionText())).toEqual([])
  })

  it('a backup that could not be saved says so calmly and keeps the earlier line', async () => {
    const user = userEvent.setup()
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(
      <BackupSection
        saveFile={() => {
          throw new Error('no space')
        }}
      />,
    )
    await screen.findByText('No backup has been made yet.')

    await user.click(screen.getByRole('button', { name: 'Export a backup' }))

    expect(
      await screen.findByText(
        'The backup could not be saved this time. Your data is unchanged.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('No backup has been made yet.')).toBeInTheDocument()
    expect(findBannedWords(sectionText())).toEqual([])
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })
})

function backupFile(text: string) {
  return new File([text], 'gentle-day-backup-2026-11-20.json', {
    type: 'application/json',
  })
}

async function chooseFile(text: string) {
  const user = userEvent.setup()
  await screen.findByText(/^(No backup|Last backup)/)
  await user.upload(
    screen.getByLabelText('Restore from a backup'),
    backupFile(text),
  )
  return user
}

const KEPT = { day: '2026-12-17', questionId: 'q', text: 'Kept' }

describe('Restoring a backup in Settings', () => {
  it('FR-10.b asks before restoring, then restores the file and says so calmly', async () => {
    render(<BackupSection saveFile={vi.fn()} />)

    const user = await chooseFile(BACKUP_FORMAT_1_SAMPLE)

    expect(
      await screen.findByText(/This backup is from 20 November 2026\./),
    ).toBeInTheDocument()
    expect(await db.reflections.count()).toBe(0)
    expect(findBannedWords(sectionText())).toEqual([])

    await user.click(
      screen.getByRole('button', { name: 'Restore this backup' }),
    )

    expect(
      await screen.findByText('Everything from the backup is back.'),
    ).toBeInTheDocument()
    expect(await db.reflections.toArray()).toEqual(sampleRowsOf(1).reflections)
    expect(
      screen.getByText('Last backup: 20 November 2026'),
    ).toBeInTheDocument()
    expect(findBannedWords(sectionText())).toEqual([])
  })

  it('FR-10.b notes today as opened again after the restore (D-23)', async () => {
    render(<BackupSection saveFile={vi.fn()} />)
    const user = await chooseFile(BACKUP_FORMAT_1_SAMPLE)
    await user.click(
      await screen.findByRole('button', { name: 'Restore this backup' }),
    )
    await screen.findByText('Everything from the backup is back.')

    expect(await db.openedDays.get(dayKeyOf(new Date()))).toBeDefined()
  })

  it('FR-10.b says where the data that was here before was saved', async () => {
    await db.reflections.put(KEPT)
    const saveFile = vi.fn()
    render(<BackupSection saveFile={saveFile} />)
    const user = await chooseFile(BACKUP_FORMAT_1_SAMPLE)

    await user.click(
      await screen.findByRole('button', { name: 'Restore this backup' }),
    )

    const name = safetyBackupFileName(new Date())
    expect(
      await screen.findByText(`What was here before is saved as ${name}.`),
    ).toBeInTheDocument()
    expect(saveFile).toHaveBeenCalledWith(name, expect.any(String))
  })

  it('choosing to keep things as they are changes nothing', async () => {
    await db.reflections.put(KEPT)
    render(<BackupSection saveFile={vi.fn()} />)
    const user = await chooseFile(BACKUP_FORMAT_1_SAMPLE)

    await user.click(
      await screen.findByRole('button', { name: 'Keep things as they are' }),
    )

    expect(
      screen.queryByRole('button', { name: 'Restore this backup' }),
    ).not.toBeInTheDocument()
    expect(await db.reflections.toArray()).toEqual([KEPT])
  })

  it.each([
    [
      'a file that is not a backup',
      '{"hello": 1}',
      'This file is not a Gentle Day backup. Nothing was changed.',
    ],
    [
      'a file that cannot be read',
      'hello',
      'This file could not be read as a backup. It may be damaged. Nothing was changed.',
    ],
    [
      'a damaged backup',
      BACKUP_FORMAT_1_SAMPLE.replace('"openedDays"', '"strangers"'),
      'This backup file is damaged, so it cannot be restored. Nothing was changed.',
    ],
    [
      'a backup from a newer version',
      BACKUP_FORMAT_1_SAMPLE.replace(
        '"formatVersion": 1',
        '"formatVersion": 2',
      ),
      'This backup comes from a newer version of Gentle Day. Update the app, then choose the file again. Nothing was changed.',
    ],
  ])(
    'FR-10.c refuses %s with a clear message and changes nothing',
    async (_what, text, message) => {
      await db.reflections.put(KEPT)
      render(<BackupSection saveFile={vi.fn()} />)

      await chooseFile(text)

      expect(await screen.findByText(message)).toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: 'Restore this backup' }),
      ).not.toBeInTheDocument()
      expect(await db.reflections.toArray()).toEqual([KEPT])
      expect(findBannedWords(sectionText())).toEqual([])
    },
  )

  it('FR-10.c a restore that cannot finish says nothing was changed', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await db.reflections.put(KEPT)
    render(
      <BackupSection
        saveFile={() => {
          throw new Error('no space')
        }}
      />,
    )
    const user = await chooseFile(BACKUP_FORMAT_1_SAMPLE)

    await user.click(
      await screen.findByRole('button', { name: 'Restore this backup' }),
    )

    expect(
      await screen.findByText(
        'The backup could not be restored this time. Nothing was changed.',
      ),
    ).toBeInTheDocument()
    expect(await db.reflections.toArray()).toEqual([KEPT])
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })
})
