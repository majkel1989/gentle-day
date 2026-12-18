import type { LibraryIdea } from './types.ts'

/** The words of one built-in idea in another language. */
export interface IdeaText {
  title: string
  tinyStep: string
  door?: string
}

/** A language's words for the built-in ideas, by idea id; a language's module goes beside this one. */
export type IdeaTexts = Readonly<Partial<Record<string, IdeaText>>>

/** The ideas with a language's words in place of the library's. Ids stay, so stored data is unaffected. */
export function libraryIn(
  library: readonly LibraryIdea[],
  texts: IdeaTexts,
): readonly LibraryIdea[] {
  if (Object.keys(texts).length === 0) return library
  return library.map((idea) => ({ ...idea, ...texts[idea.id] }))
}
