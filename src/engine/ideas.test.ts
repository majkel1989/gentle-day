import { describe, expect, it } from 'vitest'
import type { IdeaEdit, OwnIdea } from '../data/types.ts'
import { LIBRARY } from '../library/index.ts'
import { eligibleIdeas, ideasToSuggest, NO_PREFERENCES } from './ideas.ts'

const OWN_COMPLETE: OwnIdea = {
  id: 'own:juggle',
  draft: false,
  title: 'Learn to juggle',
  area: 'skills',
  minutes: 10,
  energy: 'medium',
  tinyStep: 'Find two socks',
}

const OWN_DRAFT: OwnIdea = { id: 'own:half', draft: true, title: 'Something' }

describe('the ideas the engine may suggest', () => {
  it('FR-3.b starts from every built-in idea', () => {
    const ideas = ideasToSuggest(LIBRARY, [], [])

    expect(ideas.map((idea) => idea.id)).toEqual(LIBRARY.map((idea) => idea.id))
  })

  it('FR-3.b uses the owner edits of built-in ideas, field by field', () => {
    const edit: IdeaEdit = { ideaId: 'body-001', area: 'mind', minutes: 15 }

    const ideas = ideasToSuggest(LIBRARY, [edit], [])
    const edited = ideas.find((idea) => idea.id === 'body-001')

    expect(edited).toMatchObject({
      id: 'body-001',
      title: 'Stretch like a cat after waking',
      area: 'mind',
      minutes: 15,
      energy: 'low',
    })
  })

  it('FR-3.b adds own ideas and leaves drafts out', () => {
    const ids = ideasToSuggest(LIBRARY, [], [OWN_COMPLETE, OWN_DRAFT]).map(
      (idea) => idea.id,
    )

    expect(ids).toContain('own:juggle')
    expect(ids).not.toContain('own:half')
  })

  it('FR-3.b leaves out an own idea that is missing a field, even if not marked as a draft', () => {
    const missingStep: OwnIdea = { ...OWN_COMPLETE, tinyStep: '  ' }

    const ids = ideasToSuggest([], [], [missingStep]).map((idea) => idea.id)

    expect(ids).toEqual([])
  })

  it('FR-3.b leaves out hidden ideas', () => {
    const ideas = ideasToSuggest(LIBRARY, [], [])

    const eligible = eligibleIdeas({
      ideas,
      preferences: NO_PREFERENCES,
      hiddenIds: new Set(['body-001', 'mind-002']),
    })

    expect(eligible).toHaveLength(LIBRARY.length - 2)
    expect(eligible.map((idea) => idea.id)).not.toContain('body-001')
    expect(eligible.map((idea) => idea.id)).not.toContain('mind-002')
  })

  it('FR-1.d leaves out every idea in an area marked "avoid", own ideas included', () => {
    const ideas = ideasToSuggest(LIBRARY, [], [OWN_COMPLETE])

    const eligible = eligibleIdeas({
      ideas,
      preferences: { ...NO_PREFERENCES, avoidAreas: ['skills', 'social'] },
      hiddenIds: new Set(),
    })

    expect(eligible.length).toBeGreaterThan(0)
    for (const idea of eligible) {
      expect(['skills', 'social']).not.toContain(idea.area)
    }
  })

  it('FR-1.d leaves nothing when every area is avoided', () => {
    const eligible = eligibleIdeas({
      ideas: ideasToSuggest(LIBRARY, [], []),
      preferences: {
        ...NO_PREFERENCES,
        avoidAreas: [
          'body',
          'mind',
          'creativity',
          'learning',
          'skills',
          'nature',
          'home',
          'social',
          'career',
        ],
      },
      hiddenIds: new Set(),
    })

    expect(eligible).toEqual([])
  })
})
