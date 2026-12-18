import { createContext, useContext, useMemo } from 'react'
import type { LanguageCode } from '../data/types.ts'
import { libraryIn } from '../library/texts.ts'
import type { LibraryIdea } from '../library/types.ts'
import { ENGLISH, type Language } from './languages.ts'

export interface LanguageContextValue {
  language: Language
  offered: readonly Language[]
  /** Keeps the choice and applies it at once (FR-11.b). */
  choose: (code: LanguageCode) => Promise<void>
  /** Reads the stored choice again, after a restore replaced it. */
  reload: () => Promise<void>
}

/** Without a provider the app is in English, as in most component tests. */
export const LanguageContext = createContext<LanguageContextValue>({
  language: ENGLISH,
  offered: [ENGLISH],
  choose: () => Promise.resolve(),
  reload: () => Promise.resolve(),
})

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext)
}

/** The built-in ideas in the current language. The same list until the language changes. */
export function useLibrary(
  library: readonly LibraryIdea[],
): readonly LibraryIdea[] {
  const { language } = useLanguage()
  return useMemo(
    () => libraryIn(library, language.ideas),
    [library, language.ideas],
  )
}
