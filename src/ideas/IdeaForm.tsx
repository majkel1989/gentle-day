import { useState, type SyntheticEvent } from 'react'
import type { Energy, IdeaFields } from '../data/types.ts'
import { AREAS, type AreaId } from '../library/areas.ts'
import { ENERGIES } from './catalog.ts'

const TEXT = {
  noTitle: 'Give it a few words.',
  badTime: 'Give the time as a whole number of minutes.',
  notComplete: 'Fill in each part. Only where it could lead may stay empty.',
  draftNote:
    'Only the name is needed. Until the rest is filled in, it is kept as a draft and not suggested.',
} as const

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
  const [problem, setProblem] = useState('')

  function submit(event: SyntheticEvent): void {
    event.preventDefault()
    const words = title.trim()
    const step = tinyStep.trim()
    const lead = door.trim()
    const time = minutes.trim() === '' ? undefined : Number(minutes)
    const complete =
      step !== '' && area !== '' && energy !== '' && time !== undefined
    let found = ''
    if (words === '') found = TEXT.noTitle
    else if (time !== undefined && !(Number.isInteger(time) && time > 0))
      found = TEXT.badTime
    else if (mustBeComplete && !complete) found = TEXT.notComplete
    setProblem(found)
    if (found !== '') return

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
      {textField('What is it?', title, setTitle, MAX_TITLE)}
      <label>
        Area
        <select
          value={area}
          onChange={(event) => {
            setArea(
              AREAS.find((item) => item.id === event.target.value)?.id ?? '',
            )
          }}
        >
          <option value="">Not chosen</option>
          {AREAS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Rough time in minutes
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
        Energy
        <select
          value={energy}
          onChange={(event) => {
            setEnergy(
              ENERGIES.find(([id]) => id === event.target.value)?.[0] ?? '',
            )
          }}
        >
          <option value="">Not chosen</option>
          {ENERGIES.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {textField('Smallest first step', tinyStep, setTinyStep, MAX_TEXT)}
      {textField('Where it could lead (optional)', door, setDoor, MAX_TEXT)}
      {!mustBeComplete && <p className="quiet-text">{TEXT.draftNote}</p>}
      {problem !== '' && <p role="alert">{problem}</p>}
      <div className="card-actions">
        <button type="submit" className="primary-button" disabled={busy}>
          {submitLabel}
        </button>
        <button type="button" className="quiet-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
