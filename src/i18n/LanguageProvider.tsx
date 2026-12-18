import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getSetting, setSetting } from '../data/settings.ts'
import type { LanguageCode } from '../data/types.ts'
import { LanguageContext } from './context.ts'
import {
  chooseLanguage,
  OFFERED_LANGUAGES,
  type Language,
} from './languages.ts'

/** The language to show: the stored choice, or the device's (FR-11.a). */
async function storedLanguage(
  offered: readonly [Language, ...Language[]],
): Promise<Language> {
  if (offered.length === 1) return offered[0]
  let stored: string | undefined
  try {
    stored = await getSetting('language')
  } catch (error) {
    // The device's own language still applies.
    console.error('Gentle Day: could not read the language.', error)
  }
  return chooseLanguage(stored, navigator.languages.at(0), offered)
}

interface LanguageProviderProps {
  /** A test passes a list with its own language; it must be the same list on every render. */
  offered?: readonly [Language, ...Language[]]
  children: ReactNode
}

/**
 * Gives the app its language. With more than one on offer, nothing is shown until the owner's choice
 * is read, so no other language flashes first (FR-11.a). With one, there is nothing to wait for.
 */
export function LanguageProvider({
  offered = OFFERED_LANGUAGES,
  children,
}: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language | undefined>(
    offered.length === 1 ? offered[0] : undefined,
  )

  const reload = useCallback(async () => {
    setLanguage(await storedLanguage(offered))
  }, [offered])

  useEffect(() => {
    if (offered.length === 1) return
    let current = true
    void storedLanguage(offered).then((found) => {
      if (current) setLanguage(found)
    })
    return () => {
      current = false
    }
  }, [offered])

  const choose = useCallback(
    async (code: LanguageCode) => {
      await setSetting('language', code)
      setLanguage(chooseLanguage(code, undefined, offered))
    },
    [offered],
  )

  useLayoutEffect(() => {
    if (language) document.documentElement.lang = language.code
  }, [language])

  const value = useMemo(
    () => language && { language, offered, choose, reload },
    [language, offered, choose, reload],
  )

  if (!value) return null
  return <LanguageContext value={value}>{children}</LanguageContext>
}
