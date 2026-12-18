import { useEffect, useState } from 'react'
import {
  deleteReflection,
  getReflection,
  saveReflection,
} from '../data/journey.ts'
import type { DayKey, Reflection } from '../data/types.ts'
import { useLanguage } from '../i18n/context.ts'
import { questionFor, questionText } from './questions.ts'
import { ReflectionNote } from './ReflectionNote.tsx'

/** The optional evening question on Today (FR-9.a). Give it the day as its key. */
export function TodayReflection({ day }: { day: DayKey }) {
  const [kept, setKept] = useState<{ row: Reflection | undefined }>()
  const t = useLanguage().language.messages

  useEffect(() => {
    let current = true
    getReflection(day).then(
      (row) => {
        if (current) setKept({ row })
      },
      (error: unknown) => {
        // The question is optional, so it simply stays away.
        console.error('Gentle Day: could not read the reflection.', error)
      },
    )
    return () => {
      current = false
    }
  }, [day])

  if (kept === undefined) return null
  const today = questionFor(day, t)
  const questionId = kept.row?.questionId ?? today.id

  return (
    <section className="today-section" aria-labelledby="reflection-heading">
      <h3 id="reflection-heading">{t.reflection.heading}</h3>
      <ReflectionNote
        question={questionText(questionId, t) ?? today.text}
        text={kept.row?.text}
        onSave={async (text) => {
          await saveReflection(day, questionId, text)
          setKept({ row: { day, questionId, text } })
        }}
        onDelete={async () => {
          await deleteReflection(day)
          setKept({ row: undefined })
        }}
      />
    </section>
  )
}
