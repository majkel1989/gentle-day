import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import { getInterviewAnswers, saveInterviewAnswer } from '../data/interview.ts'
import { getSetting, setSetting } from '../data/settings.ts'
import { resetDb } from '../test/resetDb.ts'
import { InterviewPage } from './InterviewPage.tsx'
import { QUESTIONS } from './questions.ts'

beforeEach(async () => {
  await resetDb()
  window.location.hash = '#/interview'
})

afterEach(() => {
  window.location.hash = ''
})

function questionHeading(text: string): Promise<HTMLElement> {
  return screen.findByRole('group', { name: text })
}

describe('InterviewPage', () => {
  it('FR-1.a one tap skips the interview and lands on today', async () => {
    const user = userEvent.setup()
    render(<InterviewPage />)
    await questionHeading('What do you already enjoy?')

    await user.click(screen.getByRole('button', { name: 'Skip, go to Today' }))

    await vi.waitFor(() => {
      expect(window.location.hash).toBe('#/today')
    })
    expect(await getSetting('interviewOffer')).toBe('skipped')
    expect(await getInterviewAnswers()).toEqual([])
  })

  it('FR-1.b saves each answer at once, and opening it again resumes from the next question', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<InterviewPage />)
    await questionHeading('What do you already enjoy?')

    await user.click(screen.getByRole('checkbox', { name: 'Nature' }))
    await user.click(screen.getByRole('checkbox', { name: 'Mind' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await questionHeading('How is your energy on a usual day?')
    await user.click(screen.getByRole('button', { name: 'Skip this one' }))
    await questionHeading('How much time is usually free for something small?')

    expect(await getInterviewAnswers()).toEqual([
      { questionId: 'energy', values: [] },
      { questionId: 'enjoy', values: ['mind', 'nature'] },
    ])

    // As if the app were closed halfway and opened again.
    unmount()
    render(<InterviewPage />)
    expect(
      await questionHeading(
        'How much time is usually free for something small?',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Question 3 of 5')).toBeInTheDocument()
    expect(await getSetting('interviewOffer')).toBeUndefined()
  })

  it('FR-1 finishing saves the last answer and lands on today', async () => {
    const user = userEvent.setup()
    for (const question of QUESTIONS.slice(0, -1)) {
      await saveInterviewAnswer(question.id, [])
    }
    render(<InterviewPage />)
    await questionHeading('Anything to leave out for now?')

    await user.click(screen.getByRole('checkbox', { name: 'Home' }))
    await user.click(screen.getByRole('button', { name: 'Finish' }))

    await vi.waitFor(() => {
      expect(window.location.hash).toBe('#/today')
    })
    expect(await getSetting('interviewOffer')).toBe('finished')
    expect(await getInterviewAnswers()).toContainEqual({
      questionId: 'avoid',
      values: ['home'],
    })
  })

  it('FR-1 the edge case: every question skipped still finishes calmly', async () => {
    const user = userEvent.setup()
    render(<InterviewPage />)

    for (const question of QUESTIONS) {
      await questionHeading(question.text)
      await user.click(screen.getByRole('button', { name: 'Skip this one' }))
    }

    await vi.waitFor(() => {
      expect(window.location.hash).toBe('#/today')
    })
    expect(await getSetting('interviewOffer')).toBe('finished')
    expect((await getInterviewAnswers()).map((a) => a.values)).toEqual(
      QUESTIONS.map(() => []),
    )
  })

  it('FR-1.c a finished interview opens again at the start, with the answers chosen, to change them', async () => {
    const user = userEvent.setup()
    for (const question of QUESTIONS) {
      await saveInterviewAnswer(
        question.id,
        question.id === 'energy' ? ['low'] : [],
      )
    }
    await setSetting('interviewOffer', 'finished')
    render(<InterviewPage />)
    await questionHeading('What do you already enjoy?')

    await user.click(screen.getByRole('button', { name: 'Next' }))
    await questionHeading('How is your energy on a usual day?')
    expect(screen.getByRole('radio', { name: 'Low' })).toBeChecked()

    await user.click(screen.getByRole('radio', { name: 'High' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await questionHeading('How much time is usually free for something small?')
    expect(await getInterviewAnswers()).toContainEqual({
      questionId: 'energy',
      values: ['high'],
    })

    // Going to Today from an edit keeps it finished.
    await user.click(screen.getByRole('button', { name: 'Skip, go to Today' }))
    expect(await getSetting('interviewOffer')).toBe('finished')
  })

  it('goes back to the previous question with its answer kept', async () => {
    const user = userEvent.setup()
    render(<InterviewPage />)
    await questionHeading('What do you already enjoy?')
    await user.click(screen.getByRole('checkbox', { name: 'Body' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await questionHeading('How is your energy on a usual day?')

    await user.click(screen.getByRole('button', { name: 'Back' }))

    await questionHeading('What do you already enjoy?')
    expect(screen.getByRole('checkbox', { name: 'Body' })).toBeChecked()
    expect(
      screen.queryByRole('button', { name: 'Back' }),
    ).not.toBeInTheDocument()
  })

  it('NFR-6 every question passes the banned-word list', async () => {
    const user = userEvent.setup()
    const { container } = render(<InterviewPage />)

    for (const question of QUESTIONS) {
      await questionHeading(question.text)
      expect(findBannedWords(container.textContent)).toEqual([])
      await user.click(screen.getByRole('button', { name: 'Skip this one' }))
    }
  })
})
