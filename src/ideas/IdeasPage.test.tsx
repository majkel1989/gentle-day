import { render, screen, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { findBannedWords } from '../content/bannedWords.ts'
import {
  listIdeaEdits,
  listIdeaStates,
  listOwnIdeas,
  logIdea,
  saveOwnIdea,
} from '../data/ideas.ts'
import { listPicks } from '../data/today.ts'
import type { IdeaFields } from '../data/types.ts'
import { ideasToSuggest } from '../engine/ideas.ts'
import { LIBRARY } from '../library/index.ts'
import { resetDb } from '../test/resetDb.ts'
import { addIdeaToDay, loadToday } from '../today/todayData.ts'
import { IdeasPage } from './IdeasPage.tsx'

const DAY = '2026-12-18'

beforeEach(resetDb)

const OWN: IdeaFields = {
  title: 'Learn to juggle',
  area: 'skills',
  minutes: 10,
  energy: 'medium',
  tinyStep: 'Find two socks',
}

const [FIRST] = LIBRARY

function card(title: string): HTMLElement {
  return screen.getByRole('listitem', { name: title })
}

function queryCard(title: string): HTMLElement | null {
  return screen.queryByRole('listitem', { name: title })
}

async function renderPage(library = LIBRARY) {
  const view = render(<IdeasPage library={library} />)
  await screen.findByRole('button', { name: 'Add your own idea' })
  return { user: userEvent.setup(), ...view }
}

async function choose(user: UserEvent, filter: string, option: string) {
  const filters = within(screen.getByRole('group', { name: 'Filter' }))
  await user.selectOptions(filters.getByLabelText(filter), option)
}

async function press(user: UserEvent, title: string, button: string) {
  await user.click(within(card(title)).getByRole('button', { name: button }))
}

function inForm() {
  return within(screen.getByRole('form'))
}

async function fill(user: UserEvent, label: string, value: string) {
  const field = inForm().getByLabelText(label)
  await user.clear(field)
  if (value !== '') await user.type(field, value)
}

async function pickOption(user: UserEvent, label: string, option: string) {
  await user.selectOptions(inForm().getByLabelText(label), option)
}

async function openAddForm(user: UserEvent) {
  await user.click(screen.getByRole('button', { name: 'Add your own idea' }))
}

async function deleteForGood(user: UserEvent, title: string) {
  await press(user, title, 'Delete')
  await press(user, title, 'Delete for good')
  await screen.findByText('Deleted.')
}

describe('browsing and filtering (FR-2.b)', () => {
  it('FR-2.b shows the library a few at a time, with more on request', async () => {
    const { user } = await renderPage()

    expect(card(FIRST.title)).toHaveTextContent(FIRST.tinyStep)
    expect(screen.getAllByRole('listitem')).toHaveLength(20)

    await user.click(screen.getByRole('button', { name: 'Show more ideas' }))

    expect(screen.getAllByRole('listitem')).toHaveLength(40)
  })

  it('FR-2.b filters by area, energy and time together', async () => {
    const { user } = await renderPage()

    await choose(user, 'Area', 'Nature')
    await choose(user, 'Energy', 'Low')
    await choose(user, 'Time', 'Up to 15 minutes')

    const wanted = LIBRARY.filter(
      (idea) =>
        idea.area === 'nature' && idea.energy === 'low' && idea.minutes <= 15,
    ).map((idea) => idea.title)
    expect(wanted.length).toBeGreaterThan(0)
    const shown = screen
      .getAllByRole('heading', { level: 4 })
      .map((heading) => heading.textContent)
    expect(shown).toEqual(wanted)
  })

  it('FR-2.b says so kindly when nothing fits the filters', async () => {
    const { user } = await renderPage()

    await choose(user, 'Show', 'Saved for later')

    expect(screen.getByText('Nothing here just now.')).toBeVisible()
  })

  it('FR-2.b saves an idea for later, and can take it back', async () => {
    const { user } = await renderPage()

    await press(user, FIRST.title, 'Save for later')
    await choose(user, 'Show', 'Saved for later')

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(await listIdeaStates()).toEqual([
      { ideaId: FIRST.id, saved: true, hidden: false },
    ])

    await press(user, FIRST.title, 'Remove from saved')
    await screen.findByText('Nothing here just now.')
  })
})

describe('hiding (FR-2.c)', () => {
  it('FR-2.c a hidden idea leaves the list until it is no longer hidden', async () => {
    const { user } = await renderPage()

    await press(user, FIRST.title, 'Hide')

    await screen.findByText('Hidden. It will not be suggested.')
    expect(queryCard(FIRST.title)).toBeNull()
    await choose(user, 'Show', 'Hidden')
    await press(user, FIRST.title, 'Stop hiding')
    await screen.findByText('Nothing here just now.')
    await choose(user, 'Show', 'All ideas')
    expect(card(FIRST.title)).toBeVisible()
  })

  it('FR-2.c a hidden idea is not suggested on Today', async () => {
    const before = await loadToday(DAY)
    const suggested = before.suggestions[0]
    const { user } = await renderPage([
      ...LIBRARY.filter((idea) => idea.id === suggested.id),
    ])

    await press(user, suggested.title, 'Hide')
    await screen.findByText('Hidden. It will not be suggested.')

    const after = await loadToday(DAY)
    expect(after.suggestions.map((idea) => idea.id)).not.toContain(suggested.id)
  })
})

describe('own ideas and drafts (FR-2.d)', () => {
  it('FR-2.d adds a complete own idea, listed first', async () => {
    const { user } = await renderPage()

    await openAddForm(user)
    await fill(user, 'What is it?', OWN.title)
    await pickOption(user, 'Area', 'Skills')
    await fill(user, 'Rough time in minutes', '10')
    await pickOption(user, 'Energy', 'Medium')
    await fill(user, 'Smallest first step', OWN.tinyStep)
    await user.click(screen.getByRole('button', { name: 'Add it' }))

    await screen.findByText('Added.')
    expect(screen.getAllByRole('listitem')[0]).toBe(card(OWN.title))
    expect(await listOwnIdeas()).toEqual([
      expect.objectContaining({ ...OWN, draft: false }),
    ])
  })

  it('FR-2.d keeps a half-filled idea as a draft, and it can be finished', async () => {
    const { user } = await renderPage()

    await openAddForm(user)
    await fill(user, 'What is it?', OWN.title)
    await user.click(screen.getByRole('button', { name: 'Add it' }))

    await screen.findByText('Added as a draft.')
    expect(card(OWN.title)).toHaveTextContent('Draft')
    const drafts = await listOwnIdeas()
    expect(drafts).toEqual([expect.objectContaining({ draft: true })])
    expect(ideasToSuggest([], [], drafts)).toEqual([])

    await press(user, OWN.title, 'Edit')
    await pickOption(user, 'Area', 'Skills')
    await fill(user, 'Rough time in minutes', '10')
    await pickOption(user, 'Energy', 'Medium')
    await fill(user, 'Smallest first step', OWN.tinyStep)
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await screen.findByText('Saved.')
    expect(await listOwnIdeas()).toEqual([
      expect.objectContaining({ id: drafts[0]?.id, draft: false }),
    ])
    expect(card(OWN.title)).not.toHaveTextContent('Draft')
  })

  it('FR-2.d asks for a name, and for a time that is a whole number', async () => {
    const { user } = await renderPage()
    await openAddForm(user)

    await user.click(screen.getByRole('button', { name: 'Add it' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Give it a few words.')

    await fill(user, 'What is it?', OWN.title)
    await fill(user, 'Rough time in minutes', '0')
    await user.click(screen.getByRole('button', { name: 'Add it' }))
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Give the time as a whole number of minutes.',
    )
    expect(await listOwnIdeas()).toEqual([])
  })

  it('FR-2 keeps two ideas with the same name, and says so', async () => {
    const { user } = await renderPage()
    await openAddForm(user)
    await fill(user, 'What is it?', FIRST.title.toUpperCase())
    await user.click(screen.getByRole('button', { name: 'Add it' }))

    await screen.findByText(
      'Added as a draft. Another idea has this name too; both are kept.',
    )
  })

  it('FR-2.d deletes an own idea after a second tap', async () => {
    await saveOwnIdea(OWN, 'own:1')
    const { user } = await renderPage()

    await press(user, OWN.title, 'Delete')
    expect(await listOwnIdeas()).toHaveLength(1)
    await press(user, OWN.title, 'Delete for good')

    await screen.findByText('Deleted.')
    expect(queryCard(OWN.title)).toBeNull()
    expect(await listOwnIdeas()).toEqual([])
  })

  it('FR-4.a deleting an own idea picked today leaves no unseen place (D-27)', async () => {
    await saveOwnIdea(OWN, 'own:1')
    await addIdeaToDay(DAY, 'own:1')
    const { user } = await renderPage()

    await deleteForGood(user, OWN.title)

    expect((await listPicks(DAY)).map((pick) => pick.status)).toEqual([
      'let-go',
    ])
    expect((await loadToday(DAY)).items).toEqual([])
  })

  it('FR-7.b a deleted own idea that was tried keeps its row, out of sight', async () => {
    await saveOwnIdea(OWN, 'own:1')
    await logIdea('own:1', 'tried', DAY)
    const { user } = await renderPage()

    await deleteForGood(user, OWN.title)

    expect(queryCard(OWN.title)).toBeNull()
    const rows = await listOwnIdeas()
    expect(rows).toEqual([
      expect.objectContaining({ id: 'own:1', area: 'skills', removed: true }),
    ])
    expect(ideasToSuggest([], [], rows)).toEqual([])
  })

  it('FR-4 a picked own idea made into a draft stays on Today', async () => {
    await saveOwnIdea(OWN, 'own:1')
    await addIdeaToDay(DAY, 'own:1')
    const { user } = await renderPage()

    await press(user, OWN.title, 'Edit')
    await fill(user, 'Smallest first step', '')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByText('Saved as a draft.')

    const { items } = await loadToday(DAY)
    expect(items.map((item) => [item.title, item.tinyStep])).toEqual([
      [OWN.title, undefined],
    ])
  })
})

describe('an open form', () => {
  it('FR-2.d keeps its words while another idea is saved or the filter changes', async () => {
    const { user } = await renderPage()
    await openAddForm(user)
    await fill(user, 'What is it?', OWN.title)

    await press(user, FIRST.title, 'Save for later')
    await within(card(FIRST.title)).findByRole('button', {
      name: 'Remove from saved',
    })
    await choose(user, 'Area', 'Nature')

    expect(inForm().getByLabelText('What is it?')).toHaveValue(OWN.title)
  })
})

describe('editing built-in ideas (FR-2.e)', () => {
  async function rename(user: UserEvent, from: string, to: string) {
    await press(user, from, 'Edit')
    await fill(user, 'What is it?', to)
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByRole('listitem', { name: to })
  }

  it('FR-2.e stores only what was changed', async () => {
    const { user } = await renderPage()

    await rename(user, FIRST.title, 'A slower walk')

    expect(await listIdeaEdits()).toEqual([
      { ideaId: FIRST.id, title: 'A slower walk' },
    ])
  })

  it('FR-2.e an edit is kept when an update ships a new library', async () => {
    const { user, unmount } = await renderPage()
    await rename(user, FIRST.title, 'A slower walk')
    unmount()

    await renderPage([
      { ...FIRST, title: 'Renamed in the update', tinyStep: 'A newer step' },
      ...LIBRARY.slice(1),
    ])

    expect(card('A slower walk')).toHaveTextContent('A newer step')
    expect(queryCard('Renamed in the update')).toBeNull()
  })

  it('FR-2.e the built-in idea can be brought back', async () => {
    const { user } = await renderPage()
    await rename(user, FIRST.title, 'A slower walk')

    await press(user, 'A slower walk', 'Bring back the original')

    await screen.findByRole('listitem', { name: FIRST.title })
    expect(await listIdeaEdits()).toEqual([])
  })

  it('FR-2.e changing a field back to the original drops the edit', async () => {
    const { user } = await renderPage()
    await rename(user, FIRST.title, 'A slower walk')

    await rename(user, 'A slower walk', FIRST.title)

    expect(await listIdeaEdits()).toEqual([])
  })

  it('FR-2.e a door that was cleared stays cleared', async () => {
    const withDoor = LIBRARY.find((idea) => idea.door !== undefined)
    if (withDoor?.door === undefined) throw new Error('No idea with a door.')
    const { user } = await renderPage([withDoor])

    await press(user, withDoor.title, 'Edit')
    await fill(user, 'Where it could lead (optional)', '')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByText('Saved.')

    const [idea] = ideasToSuggest([withDoor], await listIdeaEdits(), [])
    expect(idea.door).toBeUndefined()
    expect(card(withDoor.title)).not.toHaveTextContent(withDoor.door)
  })

  it('FR-2.e a built-in idea cannot be left half filled', async () => {
    const { user } = await renderPage()
    await press(user, FIRST.title, 'Edit')
    await fill(user, 'Smallest first step', '')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Fill in each part. Only where it could lead may stay empty.',
    )
    expect(await listIdeaEdits()).toEqual([])
  })
})

describe('wording (NFR-6)', () => {
  it('NFR-6.a the page and its form use no pressure words', async () => {
    await saveOwnIdea({ title: 'Half of an idea' }, 'own:1')
    const { user, container } = await renderPage([])
    await openAddForm(user)

    expect(findBannedWords(container.textContent)).toEqual([])
  })
})
