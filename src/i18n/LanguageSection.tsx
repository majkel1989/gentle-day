import { useState } from 'react'
import type { LanguageCode } from '../data/types.ts'
import { useLanguage } from './context.ts'

/** Settings: the choice of language, shown once there is more than one to choose (FR-11.b). */
export function LanguageSection() {
  const { language, offered, choose } = useLanguage()
  const [notSaved, setNotSaved] = useState(false)
  const t = language.messages

  if (offered.length < 2) return null

  async function handleChoose(code: LanguageCode): Promise<void> {
    setNotSaved(false)
    try {
      await choose(code)
    } catch (error) {
      console.error('Gentle Day: the language could not be saved.', error)
      setNotSaved(true)
    }
  }

  return (
    <section aria-labelledby="language-heading" className="interview-section">
      <h3 id="language-heading">{t.language.heading}</h3>
      <div className="interview-choices">
        {offered.map((item) => (
          <label key={item.code} className="interview-choice" lang={item.code}>
            <input
              type="radio"
              name="language"
              checked={item.code === language.code}
              onChange={() => {
                void handleChoose(item.code)
              }}
            />
            {item.name}
          </label>
        ))}
      </div>
      {notSaved && <p role="status">{t.common.notSaved}</p>}
    </section>
  )
}
