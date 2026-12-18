import { useEffect, useId, useState } from 'react'
import {
  removeOwnIdea,
  replaceIdeaEdit,
  resetIdeaEdit,
  saveOwnIdea,
  setIdeaState,
} from '../data/ideas.ts'
import type { IdeaFields } from '../data/types.ts'
import { AREAS, LIBRARY, type LibraryIdea } from '../library/index.ts'
import {
  ENERGIES,
  filterIdeas,
  loadIdeas,
  NO_FILTERS,
  type IdeaEntry,
  type IdeaFilters,
} from './catalog.ts'
import { IdeaForm } from './IdeaForm.tsx'

const PAGE_SIZE = 20

const TEXT = {
  notRead:
    'The ideas could not be read just now. Your data is unchanged. Opening the app again may help.',
  notSaved: 'That could not be saved just now. Nothing changed.',
  empty: 'Nothing here just now.',
  draft: 'Draft. It is not suggested until every part is filled in.',
  sameName: ' Another idea has this name too; both are kept.',
} as const

const SHOW = [
  ['all', 'All ideas'],
  ['saved', 'Saved for later'],
  ['own', 'Your own'],
  ['hidden', 'Hidden'],
] as const

const TIMES = [5, 15, 30, 60]

const AREA_LABEL = new Map<string, string>(
  AREAS.map(({ id, label }) => [id, label]),
)

function detailsOf({ area, minutes, energy }: Partial<IdeaFields>): string {
  return [
    area && AREA_LABEL.get(area),
    minutes && `about ${String(minutes)} minutes`,
    energy && `${energy} energy`,
  ]
    .filter(Boolean)
    .join(' · ')
}

/** What differs from the built-in idea; only that is stored, so an update still reaches the rest. */
function changesFrom(
  original: LibraryIdea,
  fields: Partial<IdeaFields>,
): Partial<IdeaFields> {
  const now = { ...fields, door: fields.door ?? '' }
  const before = { ...original, door: original.door ?? '' }
  const keys = [
    'title',
    'area',
    'minutes',
    'energy',
    'tinyStep',
    'door',
  ] as const
  return Object.fromEntries(
    keys.flatMap((key) =>
      now[key] === before[key] ? [] : [[key, now[key]] as const],
    ),
  )
}

interface FilterBarProps {
  filters: IdeaFilters
  onChange: (changes: Partial<IdeaFilters>) => void
}

function FilterBar({ filters, onChange }: FilterBarProps) {
  function select(
    label: string,
    value: string,
    options: readonly (readonly [string, string])[],
    onPick: (value: string) => void,
  ) {
    return (
      <label>
        {label}
        <select
          value={value}
          onChange={(event) => {
            onPick(event.target.value)
          }}
        >
          {options.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
    )
  }

  return (
    <fieldset className="idea-filters">
      <legend>Filter</legend>
      {select('Show', filters.show, SHOW, (value) => {
        onChange({ show: SHOW.find(([id]) => id === value)?.[0] ?? 'all' })
      })}
      {select(
        'Area',
        filters.area,
        [['', 'Any'], ...AREAS.map(({ id, label }) => [id, label] as const)],
        (value) => {
          onChange({ area: AREAS.find(({ id }) => id === value)?.id ?? '' })
        },
      )}
      {select('Energy', filters.energy, [['', 'Any'], ...ENERGIES], (value) => {
        onChange({ energy: ENERGIES.find(([id]) => id === value)?.[0] ?? '' })
      })}
      {select(
        'Time',
        String(filters.minutes),
        [
          ['0', 'Any'],
          ...TIMES.map(
            (time) => [String(time), `Up to ${String(time)} minutes`] as const,
          ),
        ],
        (value) => {
          onChange({ minutes: Number(value) })
        },
      )}
    </fieldset>
  )
}

interface IdeaCardProps {
  entry: IdeaEntry
  busy: boolean
  onMark: (changes: { saved?: boolean; hidden?: boolean }) => void
  onEdit: () => void
  onReset: () => void
  onDelete: () => void
}

/** Deleting takes a second tap, because it cannot be undone. */
function IdeaCard({
  entry,
  busy,
  onMark,
  onEdit,
  onReset,
  onDelete,
}: IdeaCardProps) {
  const titleId = useId()
  const [confirming, setConfirming] = useState(false)
  const { fields, saved, hidden } = entry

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
      <h4 id={titleId}>{fields.title}</h4>
      <p className="card-detail">{detailsOf(fields)}</p>
      {entry.draft && <p className="card-detail">{TEXT.draft}</p>}
      {fields.tinyStep !== undefined && (
        <p className="card-detail">{`First step: ${fields.tinyStep}`}</p>
      )}
      {fields.door !== undefined && <p className="card-door">{fields.door}</p>}
      <div className="card-actions">
        {confirming ? (
          <>
            {button('Delete for good', onDelete)}
            {button('Keep it', () => {
              setConfirming(false)
            })}
          </>
        ) : (
          <>
            {button(saved ? 'Remove from saved' : 'Save for later', () => {
              onMark({ saved: !saved })
            })}
            {button(hidden ? 'Stop hiding' : 'Hide', () => {
              onMark({ hidden: !hidden })
            })}
            {button('Edit', onEdit)}
            {entry.edited && button('Bring back the original', onReset)}
            {entry.own &&
              button('Delete', () => {
                setConfirming(true)
              })}
          </>
        )}
      </div>
    </li>
  )
}

interface IdeasPageProps {
  /** The bundled ideas; a test passes another list to stand for an app update. */
  library?: readonly LibraryIdea[]
}

/** The idea library: browse and filter, save and hide, add own ideas and change any (FR-2). */
export function IdeasPage({ library = LIBRARY }: IdeasPageProps) {
  const [entries, setEntries] = useState<IdeaEntry[] | 'not-read'>()
  const [filters, setFilters] = useState(NO_FILTERS)
  const [limit, setLimit] = useState(PAGE_SIZE)
  /** The one form that is open: an idea's id, or `new`. */
  const [editing, setEditing] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let current = true
    loadIdeas(library).then(
      (list) => {
        if (current) setEntries(list)
      },
      (error: unknown) => {
        console.error('Gentle Day: could not read the ideas.', error)
        if (current) setEntries('not-read')
      },
    )
    return () => {
      current = false
    }
  }, [library])

  if (entries === 'not-read') {
    return <p className="today-message">{TEXT.notRead}</p>
  }
  if (entries === undefined) return null
  const all = entries

  /** Runs one change and reads the list again. The change returns the words to say afterwards. */
  async function run(change: () => Promise<string>): Promise<void> {
    setBusy(true)
    let done: string | undefined
    try {
      done = await change()
    } catch (error) {
      console.error('Gentle Day: an idea could not be saved.', error)
    }
    try {
      setEntries(await loadIdeas(library))
    } catch (error) {
      console.error('Gentle Day: could not read the ideas.', error)
      setEntries('not-read')
    }
    setMessage(done ?? TEXT.notSaved)
    setBusy(false)
  }

  function sameName(title: string | undefined, id: string): string {
    const name = title?.toLowerCase()
    const taken = all.some(
      (entry) => entry.id !== id && entry.fields.title?.toLowerCase() === name,
    )
    return taken ? TEXT.sameName : ''
  }

  /** Saves an own idea: a new one when there is no id. */
  function saveOwn(fields: Partial<IdeaFields>, id?: string): void {
    void run(async () => {
      const idea = await saveOwnIdea(fields, id)
      // Only a kept form closes; its words stay when saving did not work.
      setEditing(undefined)
      const word = id === undefined ? 'Added' : 'Saved'
      const draft = idea.draft ? ' as a draft' : ''
      return `${word}${draft}.${sameName(fields.title, idea.id)}`
    })
  }

  function saveBuiltIn(id: string, fields: Partial<IdeaFields>): void {
    const original = library.find((idea) => idea.id === id)
    if (original === undefined) return
    void run(async () => {
      await replaceIdeaEdit(id, changesFrom(original, fields))
      setEditing(undefined)
      return `Saved.${sameName(fields.title, id)}`
    })
  }

  const shown = filterIdeas(entries, filters)

  return (
    <div className="today">
      <section className="today-section" aria-labelledby="add-idea-heading">
        <h3 id="add-idea-heading">Your own</h3>
        {editing === 'new' ? (
          <IdeaForm
            name="Add your own idea"
            mustBeComplete={false}
            submitLabel="Add it"
            busy={busy}
            onSave={(fields) => {
              saveOwn(fields)
            }}
            onCancel={() => {
              setEditing(undefined)
            }}
          />
        ) : (
          <button
            type="button"
            className="quiet-button"
            onClick={() => {
              setMessage('')
              setEditing('new')
            }}
          >
            Add your own idea
          </button>
        )}
      </section>

      <section className="today-section" aria-labelledby="ideas-heading">
        <h3 id="ideas-heading">The ideas</h3>
        <FilterBar
          filters={filters}
          onChange={(changes) => {
            setFilters((current) => ({ ...current, ...changes }))
            setLimit(PAGE_SIZE)
            // The form for a new idea is not part of the list, so it stays.
            setEditing((open) => (open === 'new' ? open : undefined))
            setMessage('')
          }}
        />
        <p role="status" className="today-message">
          {message}
        </p>
        {shown.length === 0 ? (
          <p className="quiet-text">{TEXT.empty}</p>
        ) : (
          <ul className="card-list">
            {shown.slice(0, limit).map((entry) =>
              editing === entry.id ? (
                <li key={entry.id} className="card">
                  <IdeaForm
                    name={`Change ${entry.fields.title ?? 'this idea'}`}
                    fields={entry.fields}
                    mustBeComplete={!entry.own}
                    submitLabel="Save changes"
                    busy={busy}
                    onSave={(fields) => {
                      if (entry.own) saveOwn(fields, entry.id)
                      else saveBuiltIn(entry.id, fields)
                    }}
                    onCancel={() => {
                      setEditing(undefined)
                    }}
                  />
                </li>
              ) : (
                <IdeaCard
                  key={entry.id}
                  entry={entry}
                  busy={busy}
                  onMark={(changes) => {
                    void run(async () => {
                      await setIdeaState(entry.id, changes)
                      return changes.hidden
                        ? 'Hidden. It will not be suggested.'
                        : ''
                    })
                  }}
                  onEdit={() => {
                    setMessage('')
                    setEditing(entry.id)
                  }}
                  onReset={() => {
                    void run(async () => {
                      await resetIdeaEdit(entry.id)
                      return 'The original is back.'
                    })
                  }}
                  onDelete={() => {
                    void run(async () => {
                      await removeOwnIdea(entry.id)
                      return 'Deleted.'
                    })
                  }}
                />
              ),
            )}
          </ul>
        )}
        {shown.length > limit && (
          <button
            type="button"
            className="quiet-button"
            onClick={() => {
              setLimit(limit + PAGE_SIZE)
            }}
          >
            Show more ideas
          </button>
        )}
      </section>
    </div>
  )
}
