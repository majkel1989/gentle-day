/** The nine areas of the idea library (FR-2.a), in the order they are listed. */
export const AREAS = [
  { id: 'body', label: 'Body' },
  { id: 'mind', label: 'Mind' },
  { id: 'creativity', label: 'Creativity' },
  { id: 'learning', label: 'Learning' },
  { id: 'skills', label: 'Skills' },
  { id: 'nature', label: 'Nature' },
  { id: 'home', label: 'Home' },
  { id: 'social', label: 'Gentle social steps' },
  { id: 'career', label: 'Career and opportunities' },
] as const

export type AreaId = (typeof AREAS)[number]['id']
