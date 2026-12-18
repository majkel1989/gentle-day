import { useState, type SyntheticEvent } from 'react'
import { useLanguage } from '../i18n/context.ts'

/** Long enough never to get in the way of "one line" that runs on. */
const MAX_LENGTH = 2000

interface ReflectionNoteProps {
  question: string
  /** The words kept for the day; none yet shows the empty field. */
  text: string | undefined
  onSave: (text: string) => Promise<void>
  onDelete: () => Promise<void>
}

/** One day's reflection: write it, change it, or delete it with a second tap (FR-9.a, FR-9.c). */
export function ReflectionNote({
  question,
  text,
  onSave,
  onDelete,
}: ReflectionNoteProps) {
  const [draft, setDraft] = useState<string | undefined>(undefined)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notSaved, setNotSaved] = useState(false)
  const t = useLanguage().language.messages
  const editing = draft !== undefined || text === undefined

  async function run(change: () => Promise<void>): Promise<void> {
    setBusy(true)
    setNotSaved(false)
    try {
      await change()
      setDraft(undefined)
      setConfirming(false)
    } catch (error) {
      console.error('Gentle Day: a reflection could not be saved.', error)
      setNotSaved(true)
    }
    setBusy(false)
  }

  function submit(event: SyntheticEvent): void {
    event.preventDefault()
    const words = (draft ?? '').trim()
    // Empty is fine: nothing is kept, and words already kept stay as they were.
    if (words === '') setDraft(undefined)
    else void run(() => onSave(words))
  }

  function button(label: string, onClick: () => void) {
    return (
      <button
        type="button"
        className="quiet-button"
        disabled={busy}
        onClick={onClick}
      >
        {label}
      </button>
    )
  }

  return (
    <div className="reflection">
      {editing ? (
        <form className="reflection-form" onSubmit={submit}>
          <label>
            {question}
            <textarea
              rows={2}
              maxLength={MAX_LENGTH}
              value={draft ?? text ?? ''}
              onChange={(event) => {
                setDraft(event.target.value)
              }}
            />
          </label>
          <div className="card-actions">
            <button type="submit" className="quiet-button" disabled={busy}>
              {t.reflection.keepWords}
            </button>
            {text !== undefined &&
              button(t.common.cancel, () => {
                setDraft(undefined)
              })}
          </div>
        </form>
      ) : (
        <>
          <p className="card-detail">{question}</p>
          <p className="reflection-text">{text}</p>
          <div className="card-actions">
            {confirming ? (
              <>
                {button(t.common.deleteForGood, () => {
                  void run(onDelete)
                })}
                {button(t.common.keepIt, () => {
                  setConfirming(false)
                })}
              </>
            ) : (
              <>
                {button(t.common.edit, () => {
                  setDraft(text)
                })}
                {button(t.common.delete, () => {
                  setConfirming(true)
                })}
              </>
            )}
          </div>
        </>
      )}
      {notSaved && <p role="alert">{t.common.notSaved}</p>}
    </div>
  )
}
