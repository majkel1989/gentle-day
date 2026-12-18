import { useEffect, useRef, useState } from 'react'
import { getInterviewAnswers, saveInterviewAnswer } from '../data/interview.ts'
import { getSetting, setSetting } from '../data/settings.ts'
import type { SettingsValues } from '../data/types.ts'
import { useLanguage } from '../i18n/context.ts'
import {
  nextQuestionIndex,
  QUESTIONS,
  questionsIn,
  type Question,
} from './questions.ts'

const TODAY_HREF = '#/today'

interface Loaded {
  answers: ReadonlyMap<string, readonly string[]>
  index: number
  offer: SettingsValues['interviewOffer'] | undefined
  /** The question shown first; focus moves only for the ones after it. */
  firstIndex: number
}

interface QuestionStepProps {
  question: Question
  position: number
  initial: readonly string[]
  busy: boolean
  /** Moves focus to the question, for every question after the one shown first. */
  takeFocus: boolean
  onAnswer: (values: string[]) => void
  onBack: (() => void) | undefined
}

function QuestionStep({
  question,
  position,
  initial,
  busy,
  takeFocus,
  onAnswer,
  onBack,
}: QuestionStepProps) {
  const [selected, setSelected] = useState<readonly string[]>(initial)
  const fieldsetRef = useRef<HTMLFieldSetElement>(null)
  const isLast = position === QUESTIONS.length
  const t = useLanguage().language.messages

  useEffect(() => {
    if (takeFocus) fieldsetRef.current?.focus()
  }, [takeFocus])

  function toggle(value: string, checked: boolean): void {
    if (question.kind === 'one') {
      setSelected([value])
      return
    }
    setSelected((current) =>
      checked ? [...current, value] : current.filter((item) => item !== value),
    )
  }

  // Answers are kept in the order the choices are listed, whatever order they were tapped in.
  const inListOrder = question.choices
    .map((choice) => choice.value)
    .filter((value) => selected.includes(value))

  return (
    <form
      className="interview-step"
      onSubmit={(event) => {
        event.preventDefault()
        onAnswer(inListOrder)
      }}
    >
      <p className="card-detail">
        {t.interview.position(position, QUESTIONS.length)}
      </p>
      <fieldset ref={fieldsetRef} tabIndex={-1}>
        <legend>{question.text}</legend>
        <div className="interview-choices">
          {question.choices.map((choice) => (
            <label key={choice.value} className="interview-choice">
              <input
                type={question.kind === 'one' ? 'radio' : 'checkbox'}
                name={question.id}
                value={choice.value}
                checked={selected.includes(choice.value)}
                onChange={(event) => {
                  toggle(choice.value, event.target.checked)
                }}
              />
              {choice.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="card-actions">
        <button type="submit" className="primary-button" disabled={busy}>
          {isLast ? t.interview.finish : t.interview.next}
        </button>
        <button
          type="button"
          className="quiet-button"
          disabled={busy}
          onClick={() => {
            onAnswer([])
          }}
        >
          {t.interview.skipOne}
        </button>
        {onBack !== undefined && (
          <button
            type="button"
            className="quiet-button"
            disabled={busy}
            onClick={onBack}
          >
            {t.interview.back}
          </button>
        )}
      </div>
    </form>
  )
}

/**
 * The optional interview (FR-1). Each answer is saved as soon as it is given, so a half-finished
 * interview carries on from the next question (FR-1.b). A finished one opens at the start with the
 * answers chosen, to change them (FR-1.c).
 */
export function InterviewPage() {
  const [loaded, setLoaded] = useState<Loaded | 'not-read' | undefined>()
  const [busy, setBusy] = useState(false)
  const [notSaved, setNotSaved] = useState(false)
  const t = useLanguage().language.messages

  useEffect(() => {
    let current = true
    Promise.all([getInterviewAnswers(), getSetting('interviewOffer')]).then(
      ([answers, offer]) => {
        if (!current) return
        const next = nextQuestionIndex(answers)
        const index = next === QUESTIONS.length ? 0 : next
        setLoaded({
          answers: new Map(answers.map((a) => [a.questionId, a.values])),
          index,
          offer,
          firstIndex: index,
        })
      },
      (error: unknown) => {
        console.error('Gentle Day: the interview could not be read.', error)
        if (current) setLoaded('not-read')
      },
    )
    return () => {
      current = false
    }
  }, [])

  async function settleAndGoToToday(
    offer: SettingsValues['interviewOffer'],
    previous: SettingsValues['interviewOffer'] | undefined,
  ): Promise<void> {
    try {
      // Skipping from an edit keeps a finished interview finished.
      if (previous === undefined || offer === 'finished') {
        await setSetting('interviewOffer', offer)
      }
    } finally {
      // Today works with or without the answers, so the way there is never blocked.
      window.location.hash = TODAY_HREF
    }
  }

  async function run(step: () => Promise<void>): Promise<void> {
    setBusy(true)
    setNotSaved(false)
    try {
      await step()
    } catch (error) {
      console.error(
        'Gentle Day: an interview answer could not be saved.',
        error,
      )
      setNotSaved(true)
    } finally {
      setBusy(false)
    }
  }

  function handleAnswer(state: Loaded, question: Question, values: string[]) {
    void run(async () => {
      await saveInterviewAnswer(question.id, values)
      const answers = new Map(state.answers).set(question.id, values)
      if (state.index === QUESTIONS.length - 1) {
        await settleAndGoToToday('finished', state.offer)
        return
      }
      setLoaded({ ...state, answers, index: state.index + 1 })
    })
  }

  function handleGoToToday() {
    const previous = typeof loaded === 'object' ? loaded.offer : undefined
    void run(() => settleAndGoToToday('skipped', previous))
  }

  const goToToday = (
    <button
      type="button"
      className="quiet-button"
      disabled={busy}
      onClick={handleGoToToday}
    >
      {t.interview.skipAll}
    </button>
  )

  if (loaded === undefined) return null
  if (loaded === 'not-read') {
    return (
      <section className="interview" aria-label={t.interview.label}>
        <p role="status">{t.interview.notRead}</p>
        {goToToday}
      </section>
    )
  }

  const state = loaded
  const question = questionsIn(t).at(state.index)
  if (question === undefined) return null

  return (
    <section className="interview" aria-label={t.interview.label}>
      <QuestionStep
        key={question.id}
        question={question}
        position={state.index + 1}
        initial={state.answers.get(question.id) ?? []}
        busy={busy}
        takeFocus={state.index !== state.firstIndex}
        onAnswer={(values) => {
          handleAnswer(state, question, values)
        }}
        onBack={
          state.index === 0
            ? undefined
            : () => {
                setLoaded({ ...state, index: state.index - 1 })
              }
        }
      />
      {notSaved && <p role="status">{t.common.notSaved}</p>}
      <div className="interview-leave">{goToToday}</div>
    </section>
  )
}
