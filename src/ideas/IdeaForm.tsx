import { useState, type SyntheticEvent } from 'react'
import type { Energy, IdeaFields } from '../data/types.ts'
import { useLanguage } from '../i18n/context.ts'
import type { Say } from '../i18n/languages.ts'
import { AREAS, type AreaId } from '../library/areas.ts'
import { ENERGIES } from './catalog.ts'

const MAX_TITLE = 120
const MAX_TEXT = 200

interface IdeaFormProps {
  name: string
  fields?: Partial<IdeaFields>
  /** A built-in idea must stay complete; an own one may be half filled in (FR-2.d). */
  mustBeComplete: boolean
  submitLabel: string
  busy: boolean
  onSave: (fields: Partial<IdeaFields>) => void
  onCancel: () => void
}

export function IdeaForm({
  name,
  fields = {},
  mustBeComplete,
  submitLabel,
  busy,
  onSave,
  onCancel,
}: IdeaFormProps) {
  const [title, setTitle] = useState(fields.title ?? '')
  const [area, setArea] = useState<AreaId | ''>(fields.area ?? '')
  const [minutes, setMinutes] = useState(String(fields.minutes ?? ''))
  const [energy, setEnergy] = useState<Energy | ''>(fields.energy ?? '')
  const [tinyStep, setTinyStep] = useState(fields.tinyStep ?? '')
  const [door, setDoor] = useState(fields.door ?? '')
  const [problem, setProblem] = useState<Say>()
  const t = useLanguage().language.messages

  function submit(event: SyntheticEvent): void {
    event.preventDefault()
    const words = title.trim()
    const step = tinyStep.trim()
    const lead = door.trim()
    const time = minutes.trim() === '' ? undefined : Number(minutes)
    const complete =
      step !== '' && area !== '' && energy !== '' && time !== undefined
    let found: Say | undefined
    if (words === '') found = (m) => m.common.giveWords
    else if (time !== undefined && !(Number.isInteger(time) && time > 0))
      found = (m) => m.ideaForm.badTime
    else if (mustBeComplete && !complete) found = (m) => m.ideaForm.notComplete
    // Kept as a function of the words, so it follows a change of language.
    setProblem(() => found)
    if (found) return

    onSave({
      title: words,
      ...(area !== '' && { area }),
      ...(time !== undefined && { minutes: time }),
      ...(energy !== '' && { energy }),
      ...(step !== '' && { tinyStep: step }),
      ...(lead !== '' && { door: lead }),
    })
  }

  function textField(
    label: string,
    value: string,
    onChange: (value: string) => void,
    maxLength: number,
  ) {
    return (
      <label>
        {label}
        <input
          type="text"
          value={value}
          maxLength={maxLength}
          onChange={(event) => {
            onChange(event.target.value)
          }}
        />
      </label>
    )
  }

  return (
    <form className="task-form" aria-label={name} noValidate onSubmit={submit}>
      {textField(t.ideaForm.what, title, setTitle, MAX_TITLE)}
      <label>
        {t.ideaForm.area}
        <select
          value={area}
          onChange={(event) => {
            setArea(
              AREAS.find((item) => item.id === event.target.value)?.id ?? '',
            )
          }}
        >
          <option value="">{t.ideaForm.notChosen}</option>
          {AREAS.map((item) => (
            <option key={item.id} value={item.id}>
              {t.areas[item.id]}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.ideaForm.minutes}
        <input
          type="number"
          inputMode="numeric"
          min={1}
          value={minutes}
          onChange={(event) => {
            setMinutes(event.target.value)
          }}
        />
      </label>
      <label>
        {t.ideaForm.energy}
        <select
          value={energy}
          onChange={(event) => {
            setEnergy(ENERGIES.find((id) => id === event.target.value) ?? '')
          }}
        >
          <option value="">{t.ideaForm.notChosen}</option>
          {ENERGIES.map((id) => (
            <option key={id} value={id}>
              {t.energies[id]}
            </option>
          ))}
        </select>
      </label>
      {textField(t.ideaForm.tinyStep, tinyStep, setTinyStep, MAX_TEXT)}
      {textField(t.ideaForm.door, door, setDoor, MAX_TEXT)}
      {!mustBeComplete && <p className="quiet-text">{t.ideaForm.draftNote}</p>}
      {problem && <p role="alert">{problem(t)}</p>}
      <div className="card-actions">
        <button type="submit" className="primary-button" disabled={busy}>
          {submitLabel}
        </button>
        <button type="button" className="quiet-button" onClick={onCancel}>
          {t.common.cancel}
        </button>
      </div>
    </form>
  )
}
