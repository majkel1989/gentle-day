import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import { listIdeaLog, listIdeaStates } from '../data/ideas.ts'
import { saveInterviewAnswer } from '../data/interview.ts'
import { getSetting } from '../data/settings.ts'
import { addPick, listPicks, updatePick } from '../data/today.ts'
import { LIBRARY, type LibraryIdea } from '../library/index.ts'
import { resetDb } from '../test/resetDb.ts'
import { TodayPage } from './TodayPage.tsx'

const DAY = '2026-12-10'
const TOMORROW = '2026-12-11'
const REST_DAY_NOTE = /A rest day is fine too/
const FULL_NOTE = /Three at a time is plenty/

beforeEach(resetDb)

function region(name: string): HTMLElement {
  return screen.getByRole('region', { name })
}

async function surpriseTitle(): Promise<string> {
  const card = await screen.findByRole('region', { name: "Today's surprise" })
  const heading = await within(card).findByRole('heading', { level: 4 })
  return heading.textContent
}

async function suggestionTitles(): Promise<string[]> {
  const ideas = await screen.findByRole('region', { name: 'A few ideas' })
  const list = await within(ideas).findAllByRole('heading', {
    level: 4,
  })
  return list.map((heading) => heading.textContent)
}

function pickedItems(): HTMLElement[] {
  return within(region('Picked for today')).queryAllByRole('listitem')
}

function pickedTitles(): string[] {
  return pickedItems().map(
    (item) => within(item).getByRole('heading', { level: 4 }).textContent,
  )
}

function pickedItem(title: string): HTMLElement {
  const item = pickedItems().find(
    (candidate) =>
      within(candidate).getByRole('heading', { level: 4 }).textContent ===
      title,
  )
  if (item === undefined) throw new Error(`"${title}" is not picked`)
  return item
}

function ideaIdOf(title: string): string {
  const idea = LIBRARY.find((candidate) => candidate.title === title)
  if (idea === undefined) throw new Error(`no idea called "${title}"`)
  return idea.id
}

function libraryIdea(index: number): LibraryIdea {
  return LIBRARY[index]
}

/** Adds the first suggestion shown to today and returns its title. */
async function addFirstSuggestion(
  user: ReturnType<typeof userEvent.setup>,
): Promise<string> {
  const [title = ''] = await suggestionTitles()
  const item = within(region('A few ideas'))
    .getAllByRole('listitem')
    .find((candidate) => candidate.textContent.includes(title))
  if (item === undefined) throw new Error('no suggestion')
  await user.click(within(item).getByRole('button', { name: 'Add to today' }))
  await vi.waitFor(() => {
    expect(pickedTitles()).toContain(title)
  })
  return title
}

/** Picks a library idea straight into the database, as an earlier visit would have. */
async function seedPick(ideaId: string, day = DAY) {
  return addPick({ day, ref: { kind: 'idea', ideaId } })
}

function pageText(): string {
  return document.body.textContent
}

describe("Today's surprise (FR-3)", () => {
  it('FR-3.a keeps the same surprise when Today is opened again the same day, and stores it (D-17)', async () => {
    const { unmount } = render(<TodayPage day={DAY} />)
    const first = await surpriseTitle()
    unmount()

    render(<TodayPage day={DAY} />)

    expect(await surpriseTitle()).toBe(first)
    expect(await getSetting('surprisesShown')).toEqual([
      expect.objectContaining({ day: DAY, ideaId: ideaIdOf(first) }),
    ])
  })

  it('FR-3.a shows a new surprise on the next day', async () => {
    const { rerender } = render(<TodayPage day={DAY} />)
    const first = await surpriseTitle()

    rerender(<TodayPage day={TOMORROW} />)

    await vi.waitFor(async () => {
      expect(await surpriseTitle()).not.toBe(first)
    })
  })

  it('FR-3.d tries the surprise in one tap: it goes on today', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    const title = await surpriseTitle()

    await user.click(
      within(region("Today's surprise")).getByRole('button', {
        name: 'Try it today',
      }),
    )

    await vi.waitFor(() => {
      expect(pickedTitles()).toEqual([title])
    })
    expect(
      within(region("Today's surprise")).getByText("It is on today's list."),
    ).toBeInTheDocument()
    expect(await listPicks(DAY)).toMatchObject([
      { ref: { kind: 'idea', ideaId: ideaIdOf(title) }, status: 'open' },
    ])
  })

  it('FR-3.d saves the surprise for later in one tap', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    const title = await surpriseTitle()

    await user.click(
      within(region("Today's surprise")).getByRole('button', {
        name: 'Save for later',
      }),
    )

    expect(
      await within(region("Today's surprise")).findByText('Saved for later.'),
    ).toBeInTheDocument()
    expect(await listIdeaStates()).toEqual([
      { ideaId: ideaIdOf(title), saved: true, hidden: false },
    ])
  })

  it('FR-3.d skips the surprise in one tap, with no warning and no count', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    const title = await surpriseTitle()

    await user.click(
      within(region("Today's surprise")).getByRole('button', { name: 'Skip' }),
    )

    const card = region("Today's surprise")
    expect(
      await within(card).findByText(
        'Set aside for today. Another surprise comes tomorrow.',
      ),
    ).toBeInTheDocument()
    expect(card.textContent).not.toMatch(/\d/)
    expect(findBannedWords(card.textContent)).toEqual([])
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(await listIdeaLog()).toMatchObject([
      { ideaId: ideaIdOf(title), kind: 'skipped', day: DAY },
    ])
  })

  it('FR-3.d keeps a skipped surprise set aside when Today is opened again', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<TodayPage day={DAY} />)
    await surpriseTitle()
    await user.click(
      within(region("Today's surprise")).getByRole('button', { name: 'Skip' }),
    )
    await screen.findByText(
      'Set aside for today. Another surprise comes tomorrow.',
    )
    unmount()

    render(<TodayPage day={DAY} />)

    expect(
      await screen.findByText(
        'Set aside for today. Another surprise comes tomorrow.',
      ),
    ).toBeInTheDocument()
  })
})

describe('Suggestions (FR-4.b)', () => {
  it('shows three suggestions that leave out the surprise', async () => {
    render(<TodayPage day={DAY} />)
    const surprise = await surpriseTitle()

    const titles = await suggestionTitles()

    expect(titles).toHaveLength(3)
    expect(titles).not.toContain(surprise)
  })

  it('FR-1.c new interview answers change the next suggestions', async () => {
    const { unmount } = render(<TodayPage day={DAY} />)
    const surprise = await surpriseTitle()
    const before = await suggestionTitles()
    const shownAreas = [...before, surprise].map(
      (title) => LIBRARY.find((idea) => idea.title === title)?.area ?? '',
    )
    unmount()

    await saveInterviewAnswer('avoid', shownAreas)
    render(<TodayPage day={DAY} />)

    const after = await suggestionTitles()
    const afterAreas = [...after, await surpriseTitle()].map(
      (title) => LIBRARY.find((idea) => idea.title === title)?.area ?? '',
    )
    expect(after).toHaveLength(3)
    expect(afterAreas.filter((area) => shownAreas.includes(area))).toEqual([])
  })

  it('FR-4.b shows other suggestions on request, and a warm rest-day note only after five', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    let previous = await suggestionTitles()

    for (let refresh = 1; refresh <= 5; refresh++) {
      expect(screen.queryByText(REST_DAY_NOTE)).not.toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Show other ideas' }))
      await vi.waitFor(async () => {
        expect(await suggestionTitles()).not.toEqual(previous)
      })
      previous = await suggestionTitles()
    }

    const note = await screen.findByText(REST_DAY_NOTE)
    expect(findBannedWords(note.textContent)).toEqual([])
    expect(note.textContent).not.toMatch(/\d/)
  })

  it('FR-4.b keeps the same suggestions and the rest-day note when Today is opened again', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<TodayPage day={DAY} />)
    for (let refresh = 1; refresh <= 5; refresh++) {
      const before = await suggestionTitles()
      await user.click(screen.getByRole('button', { name: 'Show other ideas' }))
      await vi.waitFor(async () => {
        expect(await suggestionTitles()).not.toEqual(before)
      })
    }
    const shown = await suggestionTitles()
    unmount()

    render(<TodayPage day={DAY} />)

    expect(await screen.findByText(REST_DAY_NOTE)).toBeInTheDocument()
    expect(await suggestionTitles()).toEqual(shown)
  })

  it('FR-4.b starts the next day with no rest-day note', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<TodayPage day={DAY} />)
    for (let refresh = 1; refresh <= 5; refresh++) {
      const before = await suggestionTitles()
      await user.click(screen.getByRole('button', { name: 'Show other ideas' }))
      await vi.waitFor(async () => {
        expect(await suggestionTitles()).not.toEqual(before)
      })
    }
    await screen.findByText(REST_DAY_NOTE)

    rerender(<TodayPage day={TOMORROW} />)

    await vi.waitFor(() => {
      expect(screen.queryByText(REST_DAY_NOTE)).not.toBeInTheDocument()
    })
  })
})

describe('Picked for today (FR-4.a)', () => {
  it('says calmly when nothing is picked yet', async () => {
    render(<TodayPage day={DAY} />)

    const empty = await screen.findByText(/Nothing picked yet/)

    expect(findBannedWords(empty.textContent)).toEqual([])
  })

  it('FR-4.a adds suggestions to today, refuses a fourth with a kind note, and takes it once one is let go', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    const picked = [
      await addFirstSuggestion(user),
      await addFirstSuggestion(user),
      await addFirstSuggestion(user),
    ]
    expect(pickedTitles()).toEqual(picked)

    const [fourth = ''] = await suggestionTitles()
    await user.click(
      within(region('A few ideas')).getAllByRole('button', {
        name: 'Add to today',
      })[0] ?? document.body,
    )

    const note = await screen.findByText(FULL_NOTE)
    expect(findBannedWords(note.textContent)).toEqual([])
    expect(pickedTitles()).toEqual(picked)
    expect(await listPicks(DAY)).toHaveLength(3)

    const [first = ''] = picked
    await user.click(
      within(pickedItem(first)).getByText('Other options', {
        selector: 'summary',
      }),
    )
    await user.click(
      within(pickedItem(first)).getByRole('button', { name: 'Let it go' }),
    )
    await vi.waitFor(() => {
      expect(pickedTitles()).not.toContain(first)
    })
    const item = within(region('A few ideas'))
      .getAllByRole('listitem')
      .find((candidate) => candidate.textContent.includes(fourth))
    if (item === undefined) throw new Error('the fourth is no longer offered')
    await user.click(within(item).getByRole('button', { name: 'Add to today' }))

    await vi.waitFor(() => {
      expect(pickedTitles()).toContain(fourth)
    })
  })

  it('FR-4.a shows the first step of each picked idea', async () => {
    const idea = libraryIdea(0)
    await seedPick(idea.id)

    render(<TodayPage day={DAY} />)

    const item = await screen.findByRole('listitem', {
      name: idea.title,
    })
    expect(item).toHaveTextContent(`First step: ${idea.tinyStep}`)
  })

  it('FR-4.a picked ideas are not suggested again the same day', async () => {
    const user = userEvent.setup()
    render(<TodayPage day={DAY} />)
    const title = await addFirstSuggestion(user)

    for (let refresh = 1; refresh <= 6; refresh++) {
      expect(await suggestionTitles()).not.toContain(title)
      const before = await suggestionTitles()
      await user.click(screen.getByRole('button', { name: 'Show other ideas' }))
      await vi.waitFor(async () => {
        expect(await suggestionTitles()).not.toEqual(before)
      })
    }
  })
})

describe('Done, carry, shrink and let go (FR-4.c)', () => {
  const idea = libraryIdea(0)

  it('FR-4.c marks a picked thing done in one tap, and notes it as tried', async () => {
    const user = userEvent.setup()
    await seedPick(idea.id)
    render(<TodayPage day={DAY} />)
    const item = await screen.findByRole('listitem', { name: idea.title })

    await user.click(within(item).getByRole('button', { name: 'Done' }))

    await vi.waitFor(() => {
      expect(
        within(pickedItem(idea.title)).queryByRole('button', { name: 'Done' }),
      ).not.toBeInTheDocument()
    })
    expect(pickedItem(idea.title)).toHaveTextContent('Done')
    expect(await listIdeaLog()).toMatchObject([
      { ideaId: idea.id, kind: 'tried', day: DAY },
    ])
  })

  it('FR-4.c carries an unfinished thing to tomorrow in two taps', async () => {
    const user = userEvent.setup()
    await seedPick(idea.id)
    const { rerender } = render(<TodayPage day={DAY} />)
    const item = await screen.findByRole('listitem', { name: idea.title })

    await user.click(
      within(item).getByText('Other options', { selector: 'summary' }),
    )
    await user.click(
      within(item).getByRole('button', { name: 'Carry to tomorrow' }),
    )

    await vi.waitFor(() => {
      expect(pickedTitles()).toEqual([])
    })
    expect(await screen.findByText('Moved to tomorrow.')).toBeInTheDocument()

    rerender(<TodayPage day={TOMORROW} />)
    expect(
      await screen.findByRole('listitem', { name: idea.title }),
    ).toBeInTheDocument()
  })

  it('FR-4.c shrinks an unfinished thing to its tiny first step in two taps', async () => {
    const user = userEvent.setup()
    await seedPick(idea.id)
    render(<TodayPage day={DAY} />)
    const item = await screen.findByRole('listitem', { name: idea.title })

    await user.click(
      within(item).getByText('Other options', { selector: 'summary' }),
    )
    await user.click(
      within(item).getByRole('button', { name: 'Shrink to the first step' }),
    )

    const shrunk = await screen.findByRole('listitem', { name: idea.tinyStep })
    expect(shrunk).toHaveTextContent(`A small start on: ${idea.title}`)
    expect(
      within(shrunk).queryByRole('button', {
        name: 'Shrink to the first step',
      }),
    ).not.toBeInTheDocument()
    expect(await listPicks(DAY)).toMatchObject([{ shrunk: true }])
  })

  it('FR-4.c lets an unfinished thing go in two taps', async () => {
    const user = userEvent.setup()
    await seedPick(idea.id)
    render(<TodayPage day={DAY} />)
    const item = await screen.findByRole('listitem', { name: idea.title })

    await user.click(
      within(item).getByText('Other options', { selector: 'summary' }),
    )
    await user.click(within(item).getByRole('button', { name: 'Let it go' }))

    await vi.waitFor(() => {
      expect(pickedTitles()).toEqual([])
    })
    expect(await listPicks(DAY)).toMatchObject([{ status: 'let-go' }])
    expect(await listIdeaLog()).toEqual([])
  })

  it('FR-4.c the edge case: open picks of an earlier day do not pile up on today', async () => {
    await seedPick(idea.id, '2026-12-09')

    render(<TodayPage day={DAY} />)

    expect(await screen.findByText(/Nothing picked yet/)).toBeInTheDocument()
    expect(pickedTitles()).toEqual([])
  })
})

describe('After three carry-overs (FR-4.d)', () => {
  const idea = libraryIdea(1)

  async function seedCarried(times: number) {
    const pick = await seedPick(idea.id)
    await updatePick(pick.id, { carriedCount: times })
  }

  it('FR-4.d offers to shrink, park or let go, with no count and no warning', async () => {
    await seedCarried(3)
    render(<TodayPage day={DAY} />)

    const item = await screen.findByRole('listitem', { name: idea.title })

    const offer = within(item).getByText(/keeps coming along/)
    for (const name of [
      'Shrink to the first step',
      'Park it for later',
      'Let it go',
    ]) {
      expect(within(item).getByRole('button', { name })).toBeVisible()
    }
    expect(item.textContent).not.toMatch(/\d/)
    expect(findBannedWords(item.textContent)).toEqual([])
    expect(findBannedWords(offer.textContent)).toEqual([])
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('FR-4.d makes no offer before the third carry-over', async () => {
    await seedCarried(2)
    render(<TodayPage day={DAY} />)

    await screen.findByRole('listitem', { name: idea.title })

    expect(screen.queryByText(/keeps coming along/)).not.toBeInTheDocument()
  })

  it('FR-4.d parks the idea for later and takes it off today', async () => {
    const user = userEvent.setup()
    await seedCarried(3)
    render(<TodayPage day={DAY} />)
    const item = await screen.findByRole('listitem', { name: idea.title })

    await user.click(
      within(item).getByRole('button', { name: 'Park it for later' }),
    )

    await vi.waitFor(() => {
      expect(pickedTitles()).toEqual([])
    })
    expect(await listIdeaStates()).toEqual([
      { ideaId: idea.id, saved: true, hidden: false },
    ])
  })
})

describe('Calm wording on Today (NFR-6.a)', () => {
  it('the whole page passes the banned-word list with picks, a done one and a carried one', async () => {
    const first = libraryIdea(0)
    const second = libraryIdea(1)
    const done = await seedPick(first.id)
    await updatePick(done.id, { status: 'done' })
    const carried = await seedPick(second.id)
    await updatePick(carried.id, { carriedCount: 4 })

    render(<TodayPage day={DAY} />)
    await screen.findByRole('listitem', { name: second.title })

    expect(findBannedWords(pageText())).toEqual([])
  })

  it('says plainly and calmly when a change could not be saved, and logs it for developers', async () => {
    const user = userEvent.setup()
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { db } = await import('../data/db.ts')
    render(<TodayPage day={DAY} />)
    await surpriseTitle()
    vi.spyOn(db.ideaLog, 'add').mockRejectedValueOnce(new Error('disk full'))

    await user.click(
      within(region("Today's surprise")).getByRole('button', { name: 'Skip' }),
    )

    expect(
      await screen.findByText(
        'That could not be saved just now. Nothing changed.',
      ),
    ).toBeInTheDocument()
    expect(error).toHaveBeenCalled()
    expect(
      within(region("Today's surprise")).getByRole('button', { name: 'Skip' }),
    ).toBeInTheDocument()
  })
})
