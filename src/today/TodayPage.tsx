import { useEffect, useId, useState } from 'react'
import { formatDay } from '../content/formatDay.ts'
import type { DayKey, PickRef, Task } from '../data/types.ts'
import type { Idea } from '../engine/ideas.ts'
import { TodayReflection } from '../journey/TodayReflection.tsx'
import { useEvening } from '../journey/useEvening.ts'
import { AREAS } from '../library/index.ts'
import { hrefFor, TASKS_PLACE } from '../shell/places.ts'
import { StuckHelp } from '../stuck/StuckHelp.tsx'
import { TimerCard } from '../stuck/TimerCard.tsx'
import {
  addIdeaToDay,
  addTaskToDay,
  dropFiveMinutes,
  keepGoing,
  loadToday,
  pickActions,
  REFRESHES_BEFORE_REST_NOTE,
  saveFirstStep,
  saveIdeaForLater,
  setLowEnergy,
  showOtherSuggestions,
  skipSurprise,
  startFiveMinutes,
  stopFiveMinutes,
  type PickAction,
  type TodayItem,
  type TodayView,
} from './todayData.ts'

/** From this many moves to the next day on, a pick gets a gentle offer of something lighter (FR-4.d). */
const OFFER_AFTER_CARRIES = 3

const AREA_LABEL = new Map<string, string>(
  AREAS.map((area) => [area.id, area.label]),
)

const TEXT = {
  notRead:
    'Today could not be read just now. Your data is unchanged. Opening the app again may help.',
  notSaved: 'That could not be saved just now. Nothing changed.',
  noSurprise: 'No surprise today: every idea is resting.',
  setAside: 'Set aside for today. Another surprise comes tomorrow.',
  onList: "It is on today's list.",
  saved: 'Saved for later.',
  nothingPicked:
    'Nothing picked yet. One small thing is plenty, and a quiet day is fine too.',
  noIdeas: 'No other ideas to suggest just now.',
  restDay: 'A rest day is fine too. Nothing here has to happen today.',
  full: 'Three at a time is plenty. Once one is done or let go, there is room for another.',
  offer: 'This one keeps coming along. Something lighter is fine too.',
  stopped: 'Stopped there. Five minutes is a real start.',
} as const

const PICK_MESSAGES: Record<PickAction, string> = {
  done: 'Done. Nicely tried.',
  carry: 'Moved to tomorrow.',
  shrink: 'Made smaller: just the first step now.',
  letGo: 'Let go. That is fine.',
  park: 'Parked for later.',
}

type Section = 'timer' | 'surprise' | 'picks' | 'own' | 'ideas'

interface Message {
  day: DayKey
  section: Section
  text: string
}

function ideaDetails(idea: Idea): string {
  const area = AREA_LABEL.get(idea.area) ?? idea.area
  return `${area} · about ${String(idea.minutes)} minutes · ${idea.energy} energy`
}

function IdeaText({ idea, titleId }: { idea: Idea; titleId: string }) {
  return (
    <>
      <h4 id={titleId}>{idea.title}</h4>
      <p className="card-detail">{ideaDetails(idea)}</p>
      {idea.door !== undefined && <p className="card-door">{idea.door}</p>}
    </>
  )
}

interface PickCardProps {
  item: TodayItem
  busy: boolean
  onAction: (action: PickAction) => void
  onStart: () => void
  onSaveStep: (step: string) => void
}

function PickCard({
  item,
  busy,
  onAction,
  onStart,
  onSaveStep,
}: PickCardProps) {
  const titleId = useId()
  const { pick, title, tinyStep } = item
  const canShrink = !pick.shrunk && tinyStep !== undefined
  const offer = pick.carriedCount >= OFFER_AFTER_CARRIES

  function actionButton(action: PickAction, label: string) {
    return (
      <button
        type="button"
        className="quiet-button"
        disabled={busy}
        onClick={() => {
          onAction(action)
        }}
      >
        {label}
      </button>
    )
  }

  return (
    <li className="card" aria-labelledby={titleId}>
      <h4 id={titleId}>{pick.shrunk ? (tinyStep ?? title) : title}</h4>
      {tinyStep !== undefined && (
        <p className="card-detail">
          {pick.shrunk
            ? `A small start on: ${title}`
            : `First step: ${tinyStep}`}
        </p>
      )}
      {pick.status === 'done' ? (
        <p className="pick-done">Done</p>
      ) : (
        <>
          {offer && (
            <div className="pick-offer">
              <p>{TEXT.offer}</p>
              <div className="card-actions">
                {canShrink &&
                  actionButton('shrink', 'Shrink to the first step')}
                {actionButton('park', 'Park it for later')}
                {actionButton('letGo', 'Let it go')}
              </div>
            </div>
          )}
          <div className="card-actions">
            <button
              type="button"
              className="primary-button"
              aria-describedby={titleId}
              disabled={busy}
              onClick={() => {
                onAction('done')
              }}
            >
              Done
            </button>
            <details className="more-options">
              <summary>Other options</summary>
              <div className="card-actions">
                {actionButton('carry', 'Carry to tomorrow')}
                {!offer &&
                  canShrink &&
                  actionButton('shrink', 'Shrink to the first step')}
                {!offer && actionButton('letGo', 'Let it go')}
              </div>
            </details>
          </div>
          {/* A draft idea may have no first step; only an own thing is asked for one. */}
          {(tinyStep !== undefined || pick.ref.kind === 'task') && (
            <StuckHelp
              tinyStep={tinyStep}
              describedBy={titleId}
              busy={busy}
              onStart={onStart}
              onSaveStep={onSaveStep}
            />
          )}
        </>
      )}
    </li>
  )
}

function SuggestionCard({
  idea,
  busy,
  onAdd,
  onStart,
}: {
  idea: Idea
  busy: boolean
  onAdd: () => void
  onStart: () => void
}) {
  const titleId = useId()
  return (
    <li className="card" aria-labelledby={titleId}>
      <IdeaText idea={idea} titleId={titleId} />
      <div className="card-actions">
        <button
          type="button"
          className="quiet-button"
          aria-describedby={titleId}
          disabled={busy}
          onClick={onAdd}
        >
          Add to today
        </button>
      </div>
      <StuckHelp
        tinyStep={idea.tinyStep}
        describedBy={titleId}
        busy={busy}
        onStart={onStart}
      />
    </li>
  )
}

function OwnCard({
  task,
  busy,
  onAdd,
  onStart,
  onSaveStep,
}: {
  task: Task
  busy: boolean
  onAdd: () => void
  onStart: () => void
  onSaveStep: (step: string) => void
}) {
  const titleId = useId()
  return (
    <li className="card" aria-labelledby={titleId}>
      <h4 id={titleId}>{task.title}</h4>
      {task.tinyStep !== undefined && (
        <p className="card-detail">{`First step: ${task.tinyStep}`}</p>
      )}
      <div className="card-actions">
        <button
          type="button"
          className="quiet-button"
          aria-describedby={titleId}
          disabled={busy}
          onClick={onAdd}
        >
          Add to today
        </button>
      </div>
      <StuckHelp
        tinyStep={task.tinyStep}
        describedBy={titleId}
        busy={busy}
        onStart={onStart}
        onSaveStep={onSaveStep}
      />
    </li>
  )
}

/**
 * Today: the day's surprise to try, save or skip (FR-3), a few suggestions with other ideas on request
 * (FR-4.b), and up to three picked things to do, carry, shrink or let go, with no pile from other days
 * (FR-4). Today's own tasks and routines can be picked too (FR-5). Anything here can be started small
 * when the owner is stuck, and a low-energy day brings lighter ideas (FR-6). Nothing here counts what was
 * not done (NFR-6).
 */
export function TodayPage({ day }: { day: DayKey }) {
  const [view, setView] = useState<
    { day: DayKey; data: TodayView } | 'not-read' | undefined
  >(undefined)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Message | undefined>(undefined)
  const surpriseTitleId = useId()
  const evening = useEvening()

  useEffect(() => {
    let current = true
    loadToday(day).then(
      (data) => {
        if (current) setView({ day, data })
      },
      (error: unknown) => {
        console.error("Gentle Day: could not read today's page.", error)
        if (current) setView('not-read')
      },
    )
    return () => {
      current = false
    }
  }, [day])

  /**
   * Runs one change, then reads the day again; buttons wait meanwhile, so a double tap does nothing
   * twice. The change returns the message to show, or nothing when the screen itself shows the result.
   */
  async function run(
    section: Section,
    change: () => Promise<string>,
  ): Promise<void> {
    setBusy(true)
    let text: string
    try {
      text = await change()
    } catch (error) {
      console.error('Gentle Day: a change on Today could not be saved.', error)
      text = TEXT.notSaved
    }
    try {
      setView({ day, data: await loadToday(day) })
    } catch (error) {
      console.error("Gentle Day: could not read today's page.", error)
      setView('not-read')
    }
    setMessage(text === '' ? undefined : { day, section, text })
    setBusy(false)
  }

  function start(section: Section, ref: PickRef): void {
    void run(section, async () => {
      await startFiveMinutes(day, ref)
      return ''
    })
  }

  function saveStep(section: Section, taskId: number, step: string): void {
    void run(section, async () => {
      await saveFirstStep(taskId, step)
      return ''
    })
  }

  function messageFor(section: Section) {
    return (
      <p role="status" className="today-message">
        {message?.day === day && message.section === section
          ? message.text
          : ''}
      </p>
    )
  }

  if (view === 'not-read') {
    return <p className="today-message">{TEXT.notRead}</p>
  }
  const data = view?.day === day ? view.data : undefined
  const surpriseId = data?.surprise?.idea.id

  return (
    <div className="today">
      <p className="today-date">{formatDay(day)}</p>
      {data !== undefined && (
        <>
          {data.timer !== undefined && (
            <TimerCard
              key={data.timer.record.startedAt}
              timer={data.timer}
              busy={busy}
              onStop={(record) => {
                void run('timer', async () => {
                  await stopFiveMinutes(record)
                  return TEXT.stopped
                })
              }}
              onKeepGoing={(record) => {
                void run('timer', async () => {
                  await keepGoing(record)
                  return ''
                })
              }}
              onDrop={() => {
                void run('timer', async () => {
                  await dropFiveMinutes()
                  return ''
                })
              }}
            />
          )}
          {messageFor('timer')}

          <section
            className="today-section surprise-card"
            aria-labelledby="surprise-heading"
          >
            <h3 id="surprise-heading">Today&apos;s surprise</h3>
            {data.surprise === undefined && <p>{TEXT.noSurprise}</p>}
            {data.surprise?.state === 'set-aside' && <p>{TEXT.setAside}</p>}
            {data.surprise !== undefined &&
              data.surprise.state !== 'set-aside' && (
                <>
                  <IdeaText
                    idea={data.surprise.idea}
                    titleId={surpriseTitleId}
                  />
                  {data.surprise.state === 'on-list' ? (
                    <p>{TEXT.onList}</p>
                  ) : (
                    <SurpriseActions
                      ideaId={data.surprise.idea.id}
                      saved={data.surprise.saved}
                      busy={busy}
                      onTry={(ideaId) => {
                        void run('surprise', async () =>
                          (await addIdeaToDay(day, ideaId)) ? '' : TEXT.full,
                        )
                      }}
                      onSave={(ideaId) => {
                        void run('surprise', async () => {
                          await saveIdeaForLater(ideaId)
                          return ''
                        })
                      }}
                      onSkip={(ideaId) => {
                        void run('surprise', async () => {
                          await skipSurprise(day, ideaId)
                          return ''
                        })
                      }}
                    />
                  )}
                  {data.surprise.state === 'offered' &&
                    surpriseId !== undefined && (
                      <StuckHelp
                        key={surpriseId}
                        tinyStep={data.surprise.idea.tinyStep}
                        describedBy={surpriseTitleId}
                        busy={busy}
                        onStart={() => {
                          start('surprise', {
                            kind: 'idea',
                            ideaId: surpriseId,
                          })
                        }}
                      />
                    )}
                </>
              )}
            {messageFor('surprise')}
          </section>

          <section className="today-section" aria-labelledby="picks-heading">
            <h3 id="picks-heading">Picked for today</h3>
            {data.items.length === 0 ? (
              <p className="quiet-text">{TEXT.nothingPicked}</p>
            ) : (
              <ul className="card-list">
                {data.items.map((item) => (
                  <PickCard
                    key={item.pick.id}
                    item={item}
                    busy={busy}
                    onAction={(action) => {
                      void run('picks', async () => {
                        await pickActions[action](item.pick)
                        return PICK_MESSAGES[action]
                      })
                    }}
                    onStart={() => {
                      start('picks', item.pick.ref)
                    }}
                    onSaveStep={(step) => {
                      if (item.pick.ref.kind === 'task') {
                        saveStep('picks', item.pick.ref.taskId, step)
                      }
                    }}
                  />
                ))}
              </ul>
            )}
            {messageFor('picks')}
          </section>

          <section className="today-section" aria-labelledby="own-heading">
            <h3 id="own-heading">Your own things</h3>
            {data.ownDue.length > 0 && (
              <ul className="card-list">
                {data.ownDue.map((task) => (
                  <OwnCard
                    key={task.id}
                    task={task}
                    busy={busy}
                    onAdd={() => {
                      void run('own', async () =>
                        (await addTaskToDay(day, task.id))
                          ? 'Added to today.'
                          : TEXT.full,
                      )
                    }}
                    onStart={() => {
                      start('own', { kind: 'task', taskId: task.id })
                    }}
                    onSaveStep={(step) => {
                      saveStep('own', task.id, step)
                    }}
                  />
                ))}
              </ul>
            )}
            <a className="quiet-button link-button" href={hrefFor(TASKS_PLACE)}>
              Add or change your own things
            </a>
            {messageFor('own')}
          </section>

          <section className="today-section" aria-labelledby="ideas-heading">
            <h3 id="ideas-heading">A few ideas</h3>
            <label className="interview-choice low-energy">
              <input
                type="checkbox"
                checked={data.lowEnergy}
                disabled={busy}
                onChange={(event) => {
                  const low = event.target.checked
                  void run('ideas', async () => {
                    await setLowEnergy(day, low)
                    return low ? 'Lighter ideas for today.' : ''
                  })
                }}
              />
              Low energy today
            </label>
            {data.suggestions.length === 0 ? (
              <p className="quiet-text">{TEXT.noIdeas}</p>
            ) : (
              <ul className="card-list">
                {data.suggestions.map((idea) => (
                  <SuggestionCard
                    key={idea.id}
                    idea={idea}
                    busy={busy}
                    onAdd={() => {
                      void run('ideas', async () =>
                        (await addIdeaToDay(day, idea.id))
                          ? 'Added to today.'
                          : TEXT.full,
                      )
                    }}
                    onStart={() => {
                      start('ideas', { kind: 'idea', ideaId: idea.id })
                    }}
                  />
                ))}
              </ul>
            )}
            <button
              type="button"
              className="quiet-button"
              disabled={busy}
              onClick={() => {
                void run('ideas', async () => {
                  await showOtherSuggestions(day, data.refreshes)
                  return 'Here are a few other ideas.'
                })
              }}
            >
              Show other ideas
            </button>
            {data.refreshes >= REFRESHES_BEFORE_REST_NOTE && (
              <p className="rest-note">{TEXT.restDay}</p>
            )}
            {messageFor('ideas')}
          </section>

          {evening && <TodayReflection key={day} day={day} />}
        </>
      )}
    </div>
  )
}

interface SurpriseActionsProps {
  ideaId: string
  saved: boolean
  busy: boolean
  onTry: (ideaId: string) => void
  onSave: (ideaId: string) => void
  onSkip: (ideaId: string) => void
}

/** Try, save and skip are each one tap, and skipping asks nothing (FR-3.d). */
function SurpriseActions({
  ideaId,
  saved,
  busy,
  onTry,
  onSave,
  onSkip,
}: SurpriseActionsProps) {
  return (
    <div className="card-actions">
      <button
        type="button"
        className="primary-button"
        disabled={busy}
        onClick={() => {
          onTry(ideaId)
        }}
      >
        Try it today
      </button>
      {saved ? (
        <p className="quiet-text">{TEXT.saved}</p>
      ) : (
        <button
          type="button"
          className="quiet-button"
          disabled={busy}
          onClick={() => {
            onSave(ideaId)
          }}
        >
          Save for later
        </button>
      )}
      <button
        type="button"
        className="quiet-button"
        disabled={busy}
        onClick={() => {
          onSkip(ideaId)
        }}
      >
        Skip
      </button>
    </div>
  )
}
