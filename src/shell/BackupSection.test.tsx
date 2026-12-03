import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import { setSetting } from '../data/settings.ts'
import { resetDb } from '../test/resetDb.ts'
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
