import type { LanguageCode } from '../data/types.ts'
import { PL_IDEAS } from '../library/pl.ts'
import type { IdeaTexts } from '../library/texts.ts'
import { en, type Messages } from './catalogs/en.ts'
import { pl } from './catalogs/pl.ts'

export type { Messages }

/** A message still to be worded, so words already on screen follow a change of language. */
export type Say = (messages: Messages) => string

export interface Language {
  /** Stored as the choice, and put on the page as its `lang`. */
  code: LanguageCode
  /** How dates are written. */
  locale: string
  /** Its name in itself, as Settings lists it. */
  name: string
  messages: Messages
  /** The words of the built-in ideas; none where the library's own words are used. */
  ideas: IdeaTexts
}

export const ENGLISH: Language = {
  code: 'en',
  locale: 'en-GB',
  name: 'English',
  messages: en,
  ideas: {},
}

export const POLISH: Language = {
  code: 'pl',
  locale: 'pl-PL',
  name: 'Polski',
  messages: pl,
  ideas: PL_IDEAS,
}

/**
 * The languages the app offers. Polish joins when it is complete and reviewed (D-36, T-23). Until
 * then only the `polish-preview` build offers it, for the end-to-end checks; nothing deploys that.
 */
export const OFFERED_LANGUAGES: readonly [Language, ...Language[]] =
  import.meta.env.MODE === 'polish-preview' ? [ENGLISH, POLISH] : [ENGLISH]

/**
 * The owner's choice when it is offered; otherwise the device's preferred language when that is
 * offered; otherwise English (FR-11.a).
 */
export function chooseLanguage(
  stored: string | undefined,
  preferred: string | undefined,
  offered: readonly Language[],
): Language {
  const primary = preferred?.split('-')[0]?.toLowerCase()
  return (
    offered.find((language) => language.code === stored) ??
    offered.find((language) => language.code === primary) ??
    ENGLISH
  )
}
