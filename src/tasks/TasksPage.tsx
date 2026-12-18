import { useEffect, useId, useState, type SyntheticEvent } from 'react'
import { formatDay } from '../content/formatDay.ts'
import {
  addTask,
  lastDoneDayByTask,
  listTasks,
  removeTask,
  replaceTask,
} from '../data/today.ts'
import type { DayKey, Task, TaskSchedule } from '../data/types.ts'
import { useLanguage } from '../i18n/context.ts'
import type { Language, Say } from '../i18n/languages.ts'
import { hrefFor, PLACES } from '../shell/places.ts'

/** Monday first, with the numbers `Date.getDay()` gives. */
const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0]

const MAX_LENGTH = 120

interface Draft {
  title: string
  tinyStep?: string
  schedule: TaskSchedule
}

function scheduleText(
  { schedule, paused }: Task,
  { messages, locale }: Language,
): string {
  const when =
    schedule.kind === 'once'
      ? formatDay(schedule.day, locale)
      : WEEKDAYS.filter((number) => schedule.weekdays.includes(number))
          .map((number) => messages.weekdays[number])
          .join(', ')
  return paused ? messages.tasks.paused(when) : when
}

interface TaskFormProps {
  today: DayKey
  /** The row being changed; none when adding. */
  task?: Task
  name: string
  busy: boolean
  /** Returns whether it was kept, so the words stay in the form when it was not. */
  onSave: (draft: Draft) => Promise<boolean>
  onCancel?: () => void
}

function TaskForm({
  today,
  task,
  name,
  busy,
  onSave,
  onCancel,
}: TaskFormProps) {
  const kindName = useId()
  const stored = task?.schedule
  const [title, setTitle] = useState(task?.title ?? '')
  const [tinyStep, setTinyStep] = useState(task?.tinyStep ?? '')
  const [kind, setKind] = useState<TaskSchedule['kind']>(stored?.kind ?? 'once')
  const [chosenDay, setChosenDay] = useState(
    stored?.kind === 'once' ? stored.day : undefined,
  )
  const [weekdays, setWeekdays] = useState<number[]>(
    stored?.kind === 'routine' ? stored.weekdays : [],
  )
  const [problem, setProblem] = useState<Say>()
  const t = useLanguage().language.messages
  // Until a day is chosen, the form follows the calendar past midnight.
  const day = chosenDay ?? today

  async function submit(event: SyntheticEvent): Promise<void> {
    event.preventDefault()
    const words = title.trim()
    const step = tinyStep.trim()
    // An earlier day may stay as it was; a newly chosen one is today or later.
    const keptDay = stored?.kind === 'once' && stored.day === day
    let found: Say | undefined
    if (words === '') found = (m) => m.common.giveWords
    else if (kind === 'once' && !keptDay && !(day >= today))
      found = (m) => m.tasks.noDay
    else if (kind === 'routine' && weekdays.length === 0)
      found = (m) => m.tasks.noWeekday
    setProblem(() => found)
    if (found) return

    const saved = await onSave({
      title: words,
      ...(step !== '' && { tinyStep: step }),
      schedule:
        kind === 'once'
          ? { kind, day }
          : { kind, weekdays: [...weekdays].sort((a, b) => a - b) },
    })
    if (saved && task === undefined) {
      setTitle('')
      setTinyStep('')
      setKind('once')
      setChosenDay(undefined)
      setWeekdays([])
    }
  }

  function toggle(weekday: number): void {
    setWeekdays((current) =>
      current.includes(weekday)
        ? current.filter((number) => number !== weekday)
        : [...current, weekday],
    )
  }

  return (
    <form
      className="task-form"
      aria-label={name}
      noValidate
      onSubmit={(event) => {
        void submit(event)
      }}
    >
      <label>
        {t.tasks.what}
        <input
          type="text"
          value={title}
          maxLength={MAX_LENGTH}
          onChange={(event) => {
            setTitle(event.target.value)
          }}
        />
      </label>
      <label>
        {t.tasks.tinyStep}
        <input
          type="text"
          value={tinyStep}
          maxLength={MAX_LENGTH}
          onChange={(event) => {
            setTinyStep(event.target.value)
          }}
        />
      </label>
      <fieldset>
        <legend>{t.tasks.when}</legend>
        {(['once', 'routine'] as const).map((value) => (
          <label key={value} className="interview-choice">
            <input
              type="radio"
              name={kindName}
              checked={kind === value}
              onChange={() => {
                setKind(value)
              }}
            />
            {t.tasks[value]}
          </label>
        ))}
      </fieldset>
      {kind === 'once' ? (
        <label>
          {t.tasks.day}
          <input
            type="date"
            value={day}
            min={today}
            onChange={(event) => {
              setChosenDay(event.target.value)
            }}
          />
        </label>
      ) : (
        <fieldset className="weekday-choices">
          <legend>{t.tasks.weekdays}</legend>
          {WEEKDAYS.map((number) => (
            <label key={number} className="interview-choice">
              <input
                type="checkbox"
                checked={weekdays.includes(number)}
                onChange={() => {
                  toggle(number)
                }}
              />
              {t.weekdays[number]}
            </label>
          ))}
        </fieldset>
      )}
      {problem && <p role="alert">{problem(t)}</p>}
      <div className="card-actions">
        <button type="submit" className="primary-button" disabled={busy}>
          {task === undefined ? t.common.addIt : t.common.saveChanges}
        </button>
        {onCancel && (
          <button type="button" className="quiet-button" onClick={onCancel}>
            {t.common.cancel}
          </button>
        )}
      </div>
    </form>
  )
}

interface TaskCardProps {
  task: Task
  busy: boolean
  onEdit: () => void
  onPause: () => void
  onDelete: () => void
}

/** Deleting takes a second tap, because it cannot be undone. */
function TaskCard({ task, busy, onEdit, onPause, onDelete }: TaskCardProps) {
  const titleId = useId()
  const [confirming, setConfirming] = useState(false)
  const { language } = useLanguage()
  const t = language.messages

  function button(label: string, onClick: () => void) {
    return (
      <button
        type="button"
        className="quiet-button"
        aria-describedby={titleId}
        disabled={busy}
        onClick={onClick}
      >
        {label}
      </button>
    )
  }

  return (
    <li className="card" aria-labelledby={titleId}>
      <h4 id={titleId}>{task.title}</h4>
      <p className="card-detail">{scheduleText(task, language)}</p>
      {task.tinyStep !== undefined && (
        <p className="card-detail">{t.common.firstStep(task.tinyStep)}</p>
      )}
      <div className="card-actions">
        {confirming ? (
          <>
            {button(t.common.deleteForGood, onDelete)}
            {button(t.common.keepIt, () => {
              setConfirming(false)
            })}
          </>
        ) : (
          <>
            {button(t.common.edit, onEdit)}
            {button(task.paused ? t.tasks.resume : t.tasks.pause, onPause)}
            {button(t.common.delete, () => {
              setConfirming(true)
            })}
          </>
        )}
      </div>
    </li>
  )
}

/**
 * The list to show: a one-off task done on or after its day is finished, so it rests out of sight. An
 * earlier "done", from when it was a routine or had another day, does not count.
 */
async function loadTasks(): Promise<Task[]> {
  const [tasks, lastDone] = await Promise.all([
    listTasks(),
    lastDoneDayByTask(),
  ])
  return tasks.filter(({ id, schedule }) => {
    const done = lastDone.get(id)
    return schedule.kind !== 'once' || done === undefined || done < schedule.day
  })
}

/** Own one-off tasks and routines: add, edit, pause and delete (FR-5). */
export function TasksPage({ day }: { day: DayKey }) {
  const [tasks, setTasks] = useState<Task[] | 'not-read' | undefined>()
  const [editing, setEditing] = useState<number | undefined>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Say>()
  const t = useLanguage().language.messages

  useEffect(() => {
    let current = true
    loadTasks().then(
      (list) => {
        if (current) setTasks(list)
      },
      (error: unknown) => {
        console.error('Gentle Day: could not read own things.', error)
        if (current) setTasks('not-read')
      },
    )
    return () => {
      current = false
    }
  }, [])

  /** Runs one change, then reads the list again; returns whether the change was kept. */
  async function run(
    change: () => Promise<unknown>,
    done: Say,
  ): Promise<boolean> {
    setBusy(true)
    let saved = true
    try {
      await change()
    } catch (error) {
      console.error('Gentle Day: an own thing could not be saved.', error)
      saved = false
    }
    try {
      setTasks(await loadTasks())
    } catch (error) {
      console.error('Gentle Day: could not read own things.', error)
      setTasks('not-read')
    }
    const say: Say = saved ? done : (m) => m.common.notSaved
    setMessage(() => say)
    setBusy(false)
    return saved
  }

  if (tasks === 'not-read') {
    return <p className="today-message">{t.tasks.notRead}</p>
  }
  if (tasks === undefined) return null

  return (
    <div className="today">
      <a className="quiet-button link-button" href={hrefFor(PLACES[0])}>
        {t.tasks.back}
      </a>

      <section className="today-section" aria-labelledby="new-task-heading">
        <h3 id="new-task-heading">{t.tasks.addHeading}</h3>
        <TaskForm
          today={day}
          name={t.tasks.addHeading}
          busy={busy}
          onSave={(draft) =>
            run(
              () => addTask(draft),
              (m) => m.common.added,
            )
          }
        />
      </section>

      <section className="today-section" aria-labelledby="task-list-heading">
        <h3 id="task-list-heading">{t.tasks.listHeading}</h3>
        <p role="status" className="today-message">
          {message?.(t) ?? ''}
        </p>
        {tasks.length === 0 ? (
          <p className="quiet-text">{t.tasks.empty}</p>
        ) : (
          <ul className="card-list">
            {tasks.map((task) =>
              editing === task.id ? (
                <li key={task.id} className="card">
                  <TaskForm
                    today={day}
                    task={task}
                    name={t.tasks.change(task.title)}
                    busy={busy}
                    onCancel={() => {
                      setEditing(undefined)
                    }}
                    onSave={async (draft) => {
                      const saved = await run(
                        () =>
                          replaceTask({
                            id: task.id,
                            paused: task.paused,
                            ...draft,
                          }),
                        (m) => m.common.saved,
                      )
                      if (saved) setEditing(undefined)
                      return saved
                    }}
                  />
                </li>
              ) : (
                <TaskCard
                  key={task.id}
                  task={task}
                  busy={busy}
                  onEdit={() => {
                    setEditing(task.id)
                  }}
                  onPause={() => {
                    void run(
                      () => replaceTask({ ...task, paused: !task.paused }),
                      task.paused
                        ? (m) => m.tasks.resumed
                        : (m) => m.tasks.wasPaused,
                    )
                  }}
                  onDelete={() => {
                    void run(
                      () => removeTask(task.id),
                      (m) => m.common.deleted,
                    )
                  }}
                />
              ),
            )}
          </ul>
        )}
      </section>
    </div>
  )
}
