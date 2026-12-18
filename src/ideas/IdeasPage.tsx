import { useEffect, useId, useState } from 'react'
import {
  removeOwnIdea,
  replaceIdeaEdit,
  resetIdeaEdit,
  saveOwnIdea,
  setIdeaState,
} from '../data/ideas.ts'
import type { IdeaFields } from '../data/types.ts'
import { useLanguage, useLibrary } from '../i18n/context.ts'
import type { Messages, Say } from '../i18n/languages.ts'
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

const SHOW = [
  ['all', 'showAll'],
  ['saved', 'showSaved'],
  ['own', 'showOwn'],
  ['hidden', 'showHidden'],
] as const

const TIMES = [5, 15, 30, 60]

function detailsOf(
  { area, minutes, energy }: Partial<IdeaFields>,
  t: Messages,
): string {
  return [
    area && t.areas[area],
    minutes && t.common.aboutMinutes(minutes),
    energy && t.energyDetails[energy],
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
  const t = useLanguage().language.messages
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
      <legend>{t.ideas.filter}</legend>
      {select(
        t.ideas.show,
        filters.show,
        SHOW.map(([id, key]) => [id, t.ideas[key]] as const),
        (value) => {
          onChange({ show: SHOW.find(([id]) => id === value)?.[0] ?? 'all' })
        },
      )}
      {select(
        t.ideas.area,
        filters.area,
        [
          ['', t.ideas.any],
          ...AREAS.map(({ id }) => [id, t.areas[id]] as const),
        ],
        (value) => {
          onChange({ area: AREAS.find(({ id }) => id === value)?.id ?? '' })
        },
      )}
      {select(
        t.ideas.energy,
        filters.energy,
        [
          ['', t.ideas.any],
          ...ENERGIES.map((id) => [id, t.energies[id]] as const),
        ],
        (value) => {
          onChange({ energy: ENERGIES.find((id) => id === value) ?? '' })
        },
      )}
      {select(
        t.ideas.time,
        String(filters.minutes),
        [
          ['0', t.ideas.any],
          ...TIMES.map(
            (time) => [String(time), t.ideas.upToMinutes(time)] as const,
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
  const t = useLanguage().language.messages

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
      <p className="card-detail">{detailsOf(fields, t)}</p>
      {entry.draft && <p className="card-detail">{t.ideas.draft}</p>}
      {fields.tinyStep !== undefined && (
        <p className="card-detail">{t.common.firstStep(fields.tinyStep)}</p>
      )}
      {fields.door !== undefined && <p className="card-door">{fields.door}</p>}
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
            {button(saved ? t.ideas.removeSaved : t.ideas.saveForLater, () => {
              onMark({ saved: !saved })
            })}
            {button(hidden ? t.ideas.unhide : t.ideas.hide, () => {
              onMark({ hidden: !hidden })
            })}
            {button(t.common.edit, onEdit)}
            {entry.edited && button(t.ideas.bringBack, onReset)}
            {entry.own &&
              button(t.common.delete, () => {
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
export function IdeasPage({ library: bundled = LIBRARY }: IdeasPageProps) {
  const library = useLibrary(bundled)
  const t = useLanguage().language.messages
  const [entries, setEntries] = useState<IdeaEntry[] | 'not-read'>()
  const [filters, setFilters] = useState(NO_FILTERS)
  const [limit, setLimit] = useState(PAGE_SIZE)
  /**
   * The one form that is open: a new idea, or one being changed. For a built-in idea it keeps the
   * words the form opened with, so a change of language meanwhile does not make them look edited.
   */
  const [editing, setEditing] = useState<{
    id: string
    original?: LibraryIdea | undefined
  }>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Say>()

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
    return <p className="today-message">{t.ideas.notRead}</p>
  }
  if (entries === undefined) return null
  const all = entries

  /** Runs one change and reads the list again. The change returns the words to say afterwards. */
  async function run(change: () => Promise<Say | undefined>): Promise<void> {
    setBusy(true)
    let done: Say | undefined
    try {
      done = await change()
    } catch (error) {
      console.error('Gentle Day: an idea could not be saved.', error)
      done = (m) => m.common.notSaved
    }
    try {
      setEntries(await loadIdeas(library))
    } catch (error) {
      console.error('Gentle Day: could not read the ideas.', error)
      setEntries('not-read')
    }
    setMessage(() => done)
    setBusy(false)
  }

  function sameName(said: Say, title: string | undefined, id: string): Say {
    const name = title?.toLowerCase()
    const taken = all.some(
      (entry) => entry.id !== id && entry.fields.title?.toLowerCase() === name,
    )
    return taken ? (m) => m.ideas.withSameName(said(m)) : said
  }

  /** Saves an own idea: a new one when there is no id. */
  function saveOwn(fields: Partial<IdeaFields>, id?: string): void {
    void run(async () => {
      const idea = await saveOwnIdea(fields, id)
      // Only a kept form closes; its words stay when saving did not work.
      setEditing(undefined)
      let said: Say
      if (id === undefined) {
        said = idea.draft ? (m) => m.ideas.addedDraft : (m) => m.common.added
      } else {
        said = idea.draft ? (m) => m.ideas.savedDraft : (m) => m.common.saved
      }
      return sameName(said, fields.title, idea.id)
    })
  }

  function saveBuiltIn(id: string, fields: Partial<IdeaFields>): void {
    const original = editing?.original
    if (original === undefined) return
    void run(async () => {
      await replaceIdeaEdit(id, changesFrom(original, fields))
      setEditing(undefined)
      return sameName((m) => m.common.saved, fields.title, id)
    })
  }

  const shown = filterIdeas(entries, filters)

  return (
    <div className="today">
      <section className="today-section" aria-labelledby="add-idea-heading">
        <h3 id="add-idea-heading">{t.ideas.ownHeading}</h3>
        {editing?.id === 'new' ? (
          <IdeaForm
            name={t.ideas.addOwn}
            mustBeComplete={false}
            submitLabel={t.common.addIt}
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
              setMessage(undefined)
              setEditing({ id: 'new' })
            }}
          >
            {t.ideas.addOwn}
          </button>
        )}
      </section>

      <section className="today-section" aria-labelledby="ideas-heading">
        <h3 id="ideas-heading">{t.ideas.listHeading}</h3>
        <FilterBar
          filters={filters}
          onChange={(changes) => {
            setFilters((current) => ({ ...current, ...changes }))
            setLimit(PAGE_SIZE)
            // The form for a new idea is not part of the list, so it stays.
            setEditing((open) => (open?.id === 'new' ? open : undefined))
            setMessage(undefined)
          }}
        />
        <p role="status" className="today-message">
          {message?.(t) ?? ''}
        </p>
        {shown.length === 0 ? (
          <p className="quiet-text">{t.ideas.empty}</p>
        ) : (
          <ul className="card-list">
            {shown.slice(0, limit).map((entry) =>
              editing?.id === entry.id ? (
                <li key={entry.id} className="card">
                  <IdeaForm
                    name={t.ideas.change(entry.fields.title)}
                    fields={entry.fields}
                    mustBeComplete={!entry.own}
                    submitLabel={t.common.saveChanges}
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
                      return changes.hidden ? (m) => m.ideas.hidden : undefined
                    })
                  }}
                  onEdit={() => {
                    setMessage(undefined)
                    setEditing({
                      id: entry.id,
                      original: library.find((idea) => idea.id === entry.id),
                    })
                  }}
                  onReset={() => {
                    void run(async () => {
                      await resetIdeaEdit(entry.id)
                      return (m) => m.ideas.originalBack
                    })
                  }}
                  onDelete={() => {
                    void run(async () => {
                      await removeOwnIdea(entry.id)
                      return (m) => m.common.deleted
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
            {t.ideas.showMore}
          </button>
        )}
      </section>
    </div>
  )
}
