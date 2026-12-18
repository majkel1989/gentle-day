import { useState, type SyntheticEvent } from 'react'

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
  const [problem, setProblem] = useState('')

  function submit(event: SyntheticEvent): void {
    event.preventDefault()
    const words = step.trim()
    setProblem(words === '' ? 'Give it a few words.' : '')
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
        I&apos;m stuck
      </button>
      {open && tinyStep !== undefined && (
        <div className="stuck-panel">
          <p>{`Start here: ${tinyStep}`}</p>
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
              Just five minutes
            </button>
          </div>
        </div>
      )}
      {open && tinyStep === undefined && (
        <form className="stuck-panel" noValidate onSubmit={submit}>
          <label>
            The smallest thing you could do in two minutes
            <input
              type="text"
              value={step}
              maxLength={MAX_LENGTH}
              onChange={(event) => {
                setStep(event.target.value)
              }}
            />
          </label>
          {problem !== '' && <p role="alert">{problem}</p>}
          <div className="card-actions">
            <button type="submit" className="primary-button" disabled={busy}>
              Keep it
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
