import { useState, type SyntheticEvent } from 'react'
import { useLanguage } from '../i18n/context.ts'

const MAX_LENGTH = 120

interface StuckHelpProps {
  /** An own thing may have none yet; then the owner is asked for one. */
  tinyStep: string | undefined
  /** The id of the item's heading, so each button says which thing it is for. */
  describedBy: string
  busy: boolean
  onStart: () => void
  onSaveStep?: (step: string) => void
}

/** "I'm stuck": the tiny first step of one thing, and a start of just five minutes (FR-6.a, FR-6.b). */
export function StuckHelp({
  tinyStep,
  describedBy,
  busy,
  onStart,
  onSaveStep,
}: StuckHelpProps) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState('')
  const [noWords, setNoWords] = useState(false)
  const t = useLanguage().language.messages

  function submit(event: SyntheticEvent): void {
    event.preventDefault()
    const words = step.trim()
    setNoWords(words === '')
    if (words !== '') onSaveStep?.(words)
  }

  return (
    <div className="stuck">
      <button
        type="button"
        className="quiet-button"
        aria-describedby={describedBy}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open)
        }}
      >
        {t.stuck.button}
      </button>
      {open && tinyStep !== undefined && (
        <div className="stuck-panel">
          <p>{t.stuck.startHere(tinyStep)}</p>
          <div className="card-actions">
            <button
              type="button"
              className="primary-button"
              disabled={busy}
              onClick={() => {
                setOpen(false)
                onStart()
              }}
            >
              {t.stuck.justFive}
            </button>
          </div>
        </div>
      )}
      {open && tinyStep === undefined && (
        <form className="stuck-panel" noValidate onSubmit={submit}>
          <label>
            {t.stuck.smallest}
            <input
              type="text"
              value={step}
              maxLength={MAX_LENGTH}
              onChange={(event) => {
                setStep(event.target.value)
              }}
            />
          </label>
          {noWords && <p role="alert">{t.common.giveWords}</p>}
          <div className="card-actions">
            <button type="submit" className="primary-button" disabled={busy}>
              {t.common.keepIt}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
