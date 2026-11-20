import { beforeEach, describe, expect, it } from 'vitest'
import { resetDb } from '../test/resetDb.ts'
import {
  listIdeaEdits,
  listIdeaLog,
  listIdeaStates,
  listOwnIdeas,
  logIdea,
  removeOwnIdea,
  resetIdeaEdit,
  saveIdeaEdit,
  saveOwnIdea,
  setIdeaState,
} from './ideas.ts'
import type { IdeaFields } from './types.ts'

beforeEach(resetDb)

const COMPLETE_IDEA: IdeaFields = {
  title: 'Learn to juggle',
  area: 'skills',
  minutes: 10,
  energy: 'medium',
  tinyStep: 'Find two socks',
}

describe('idea states', () => {
  it('FR-2.b saves an idea for later, and it is not hidden', async () => {
    await setIdeaState('body-001', { saved: true })

    expect(await listIdeaStates()).toEqual([
      { ideaId: 'body-001', saved: true, hidden: false },
    ])
  })

  it('FR-2.c a hidden idea stays hidden when it is also saved or unsaved', async () => {
    await setIdeaState('body-001', { hidden: true })
    await setIdeaState('body-001', { saved: true })
    await setIdeaState('body-001', { saved: false })

    expect(await listIdeaStates()).toEqual([
      { ideaId: 'body-001', saved: false, hidden: true },
    ])
  })

  it('FR-2.c an idea can be unhidden', async () => {
    await setIdeaState('body-001', { hidden: true })
    await setIdeaState('body-001', { hidden: false })

    expect(await listIdeaStates()).toEqual([
      { ideaId: 'body-001', saved: false, hidden: false },
    ])
  })
})

describe('what was tried and skipped', () => {
  it('FR-7.a keeps every time an idea was tried, in order, with the day', async () => {
    await logIdea('body-001', 'tried', '2026-11-18')
    await logIdea('mind-004', 'skipped', '2026-11-19')
    await logIdea('body-001', 'tried', '2026-11-25')

    expect(await listIdeaLog()).toEqual([
      expect.objectContaining({
        ideaId: 'body-001',
        kind: 'tried',
        day: '2026-11-18',
      }),
      expect.objectContaining({
        ideaId: 'mind-004',
        kind: 'skipped',
        day: '2026-11-19',
      }),
      expect.objectContaining({
        ideaId: 'body-001',
        kind: 'tried',
        day: '2026-11-25',
      }),
    ])
  })
})

describe('edits to built-in ideas', () => {
  it('FR-2.e stores only the changed fields, apart from the library', async () => {
    await saveIdeaEdit('body-001', { title: 'A slower walk' })

    expect(await listIdeaEdits()).toEqual([
      { ideaId: 'body-001', title: 'A slower walk' },
    ])
  })

  it('FR-2.e later edits add to earlier ones', async () => {
    await saveIdeaEdit('body-001', { title: 'A slower walk' })
    await saveIdeaEdit('body-001', { minutes: 20 })

    expect(await listIdeaEdits()).toEqual([
      { ideaId: 'body-001', title: 'A slower walk', minutes: 20 },
    ])
  })

  it('FR-2.e an edit can be undone to bring back the built-in idea', async () => {
    await saveIdeaEdit('body-001', { title: 'A slower walk' })

    await resetIdeaEdit('body-001')

    expect(await listIdeaEdits()).toEqual([])
  })
})

describe("the owner's own ideas", () => {
  it('FR-2.d a complete own idea is kept as ready, with a new id', async () => {
    const idea = await saveOwnIdea(COMPLETE_IDEA)

    expect(idea).toMatchObject({ ...COMPLETE_IDEA, draft: false })
    expect(idea.id).toMatch(/^own:/)
    expect(await listOwnIdeas()).toEqual([idea])
  })

  it('FR-2.d a half-filled own idea is kept as a draft', async () => {
    const idea = await saveOwnIdea({ title: 'Learn to juggle' })

    expect(idea.draft).toBe(true)
    expect((await listOwnIdeas())[0]?.draft).toBe(true)
  })

  it('FR-2.d a title with only spaces does not count as filled in', async () => {
    const idea = await saveOwnIdea({ ...COMPLETE_IDEA, tinyStep: '   ' })

    expect(idea.draft).toBe(true)
  })

  it('FR-2.d finishing a draft makes it ready, under the same id', async () => {
    const draft = await saveOwnIdea({ title: 'Learn to juggle' })

    const ready = await saveOwnIdea(COMPLETE_IDEA, draft.id)

    expect(ready).toMatchObject({ id: draft.id, draft: false })
    expect(await listOwnIdeas()).toHaveLength(1)
  })

  it('FR-2.d two own ideas get different ids, even with the same title', async () => {
    const first = await saveOwnIdea(COMPLETE_IDEA)
    const second = await saveOwnIdea(COMPLETE_IDEA)

    expect(first.id).not.toBe(second.id)
  })

  it('FR-2.d an own idea can be deleted', async () => {
    const idea = await saveOwnIdea(COMPLETE_IDEA)

    await removeOwnIdea(idea.id)

    expect(await listOwnIdeas()).toEqual([])
  })
})
