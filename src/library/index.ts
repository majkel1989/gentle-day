import { BODY_IDEAS } from './body.ts'
import { CAREER_IDEAS } from './career.ts'
import { CREATIVITY_IDEAS } from './creativity.ts'
import { HOME_IDEAS } from './home.ts'
import { LEARNING_IDEAS } from './learning.ts'
import { MIND_IDEAS } from './mind.ts'
import { NATURE_IDEAS } from './nature.ts'
import { SKILLS_IDEAS } from './skills.ts'
import { SOCIAL_IDEAS } from './social.ts'
import type { LibraryIdea } from './types.ts'

export { AREAS } from './areas.ts'
export type { AreaId } from './areas.ts'
export type { LibraryIdea } from './types.ts'

/** The built-in ideas, written once and bundled with the app (FR-2.a). Owner edits live in the database. */
export const LIBRARY: readonly LibraryIdea[] = [
  ...BODY_IDEAS,
  ...MIND_IDEAS,
  ...CREATIVITY_IDEAS,
  ...LEARNING_IDEAS,
  ...SKILLS_IDEAS,
  ...NATURE_IDEAS,
  ...HOME_IDEAS,
  ...SOCIAL_IDEAS,
  ...CAREER_IDEAS,
]
