import { useEffect, useId, useState, type ReactNode } from 'react'
import { formatDay } from '../content/formatDay.ts'
import type { DayKey, PickRef, Task } from '../data/types.ts'
import type { Idea } from '../engine/ideas.ts'
import { useLanguage, useLibrary } from '../i18n/context.ts'
import type { Say } from '../i18n/languages.ts'
import { TodayReflection } from '../journey/TodayReflection.tsx'
import { useEvening } from '../journey/useEvening.ts'
import { LIBRARY } from '../library/index.ts'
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

type Section = 'timer' | 'surprise' | 'picks' | 'own' | 'ideas'

interface Message {
  day: DayKey
  section: Section
  say: Say
}

function IdeaText({ idea, titleId }: { idea: Idea; titleId: string }) {
  const t = useLanguage().language.messages
  const details = [
    t.areas[idea.area],
    t.common.aboutMinutes(idea.minutes),
    t.energyDetails[idea.energy],
  ].join(' · ')
  return (
    <>
      <h4 id={titleId}>{idea.title}</h4>
      <p className="card-detail">{details}</p>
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
  const t = useLanguage().language.messages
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
            ? t.today.smallStart(title)
            : t.common.firstStep(tinyStep)}
        </p>
      )}
      {pick.status === 'done' ? (
        <p className="pick-done">{t.today.done}</p>
      ) : (
        <>
          {offer && (
            <div className="pick-offer">
              <p>{t.today.offer}</p>
              <div className="card-actions">
                {canShrink && actionButton('shrink', t.today.shrink)}
                {actionButton('park', t.today.park)}
                {actionButton('letGo', t.today.letGo)}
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
              {t.today.done}
            </button>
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
            <details className="more-options">
              <summary>{t.today.otherOptions}</summary>
              <div className="card-actions">
                {actionButton('carry', t.today.carry)}
                {!offer && canShrink && actionButton('shrink', t.today.shrink)}
                {!offer && actionButton('letGo', t.today.letGo)}
              </div>
            </details>
          </div>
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
  const t = useLanguage().language.messages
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
          {t.today.addToToday}
        </button>
        <StuckHelp
          tinyStep={idea.tinyStep}
          describedBy={titleId}
          busy={busy}
          onStart={onStart}
        />
      </div>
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
  const t = useLanguage().language.messages
  return (
    <li className="card" aria-labelledby={titleId}>
      <h4 id={titleId}>{task.title}</h4>
      {task.tinyStep !== undefined && (
        <p className="card-detail">{t.common.firstStep(task.tinyStep)}</p>
      )}
      <div className="card-actions">
        <button
          type="button"
          className="quiet-button"
          aria-describedby={titleId}
          disabled={busy}
          onClick={onAdd}
        >
          {t.today.addToToday}
        </button>
        <StuckHelp
          tinyStep={task.tinyStep}
          describedBy={titleId}
          busy={busy}
          onStart={onStart}
          onSaveStep={onSaveStep}
        />
      </div>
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
export function TodayPage({
  day,
  notice,
}: {
  day: DayKey
  /** A quiet note shown under the date, so the date stays with the greeting. */
  notice?: ReactNode
}) {
  const [view, setView] = useState<
    { day: DayKey; data: TodayView } | 'not-read' | undefined
  >(undefined)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Message | undefined>(undefined)
  const surpriseTitleId = useId()
  const evening = useEvening()
  const { messages: t, locale } = useLanguage().language
  const library = useLibrary(LIBRARY)

  useEffect(() => {
    let current = true
    loadToday(day, library).then(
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
  }, [day, library])

  /**
   * Runs one change, then reads the day again; buttons wait meanwhile, so a double tap does nothing
   * twice. The change returns the message to show, or nothing when the screen itself shows the result.
   */
  async function run(
    section: Section,
    change: () => Promise<Say | undefined>,
  ): Promise<void> {
    setBusy(true)
    let say: Say | undefined
    try {
      say = await change()
    } catch (error) {
      console.error('Gentle Day: a change on Today could not be saved.', error)
      say = (m) => m.common.notSaved
    }
    try {
      setView({ day, data: await loadToday(day, library) })
    } catch (error) {
      console.error("Gentle Day: could not read today's page.", error)
      setView('not-read')
    }
    setMessage(say && { day, section, say })
    setBusy(false)
  }

  function start(section: Section, ref: PickRef): void {
    void run(section, async () => {
      await startFiveMinutes(day, ref)
      return undefined
    })
  }

  function saveStep(section: Section, taskId: number, step: string): void {
    void run(section, async () => {
      await saveFirstStep(taskId, step)
      return undefined
    })
  }

  function messageFor(section: Section) {
    return (
      <p role="status" className="today-message">
        {message?.day === day && message.section === section
          ? message.say(t)
          : ''}
      </p>
    )
  }

  if (view === 'not-read') {
    return <p className="today-message">{t.today.notRead}</p>
  }
  const data = view?.day === day ? view.data : undefined
  const surpriseId = data?.surprise?.idea.id

  return (
    <div className="today">
      <p className="today-date">{formatDay(day, locale)}</p>
      {notice}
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
                  return (m) => m.timer.stopped
                })
              }}
              onKeepGoing={(record) => {
                void run('timer', async () => {
                  await keepGoing(record)
                  return undefined
                })
              }}
              onDrop={() => {
                void run('timer', async () => {
                  await dropFiveMinutes()
                  return undefined
                })
              }}
            />
          )}
          {messageFor('timer')}

          <section
            className="today-section surprise-card"
            aria-labelledby="surprise-heading"
          >
            <h3 id="surprise-heading">{t.today.surpriseHeading}</h3>
            {data.surprise === undefined && <p>{t.today.noSurprise}</p>}
            {data.surprise?.state === 'set-aside' && <p>{t.today.setAside}</p>}
            {data.surprise !== undefined &&
              data.surprise.state !== 'set-aside' && (
                <>
                  <IdeaText
                    idea={data.surprise.idea}
                    titleId={surpriseTitleId}
                  />
                  {data.surprise.state === 'on-list' ? (
                    <p>{t.today.onList}</p>
                  ) : (
                    <SurpriseActions
                      ideaId={data.surprise.idea.id}
                      saved={data.surprise.saved}
                      busy={busy}
                      onTry={(ideaId) => {
                        void run('surprise', async () =>
                          (await addIdeaToDay(day, ideaId))
                            ? undefined
                            : (m) => m.today.full,
                        )
                      }}
                      onSave={(ideaId) => {
                        void run('surprise', async () => {
                          await saveIdeaForLater(ideaId)
                          return undefined
                        })
                      }}
                      onSkip={(ideaId) => {
                        void run('surprise', async () => {
                          await skipSurprise(day, ideaId)
                          return undefined
                        })
                      }}
                    >
                      {surpriseId !== undefined && (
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
                    </SurpriseActions>
                  )}
                </>
              )}
            {messageFor('surprise')}
          </section>

          <section className="today-section" aria-labelledby="picks-heading">
            <h3 id="picks-heading">{t.today.picksHeading}</h3>
            {data.items.length === 0 ? (
              <p className="quiet-text">{t.today.nothingPicked}</p>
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
                        return (m) => m.today.after[action]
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
            <h3 id="own-heading">{t.today.ownHeading}</h3>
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
                          ? (m) => m.today.addedToToday
                          : (m) => m.today.full,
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
              {t.today.ownLink}
            </a>
            {messageFor('own')}
          </section>

          <section className="today-section" aria-labelledby="ideas-heading">
            <h3 id="ideas-heading">{t.today.ideasHeading}</h3>
            <label className="interview-choice low-energy">
              <input
                type="checkbox"
                checked={data.lowEnergy}
                disabled={busy}
                onChange={(event) => {
                  const low = event.target.checked
                  void run('ideas', async () => {
                    await setLowEnergy(day, low)
                    return low ? (m) => m.today.lighter : undefined
                  })
                }}
              />
              {t.today.lowEnergy}
            </label>
            {data.suggestions.length === 0 ? (
              <p className="quiet-text">{t.today.noIdeas}</p>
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
                          ? (m) => m.today.addedToToday
                          : (m) => m.today.full,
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
                  return (m) => m.today.otherShown
                })
              }}
            >
              {t.today.showOther}
            </button>
            {data.refreshes >= REFRESHES_BEFORE_REST_NOTE && (
              <p className="rest-note">{t.today.restDay}</p>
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
  /** "Start here" sits in the same row as the three choices. */
  children?: ReactNode
}

/** Try, save and skip are each one tap, and skipping asks nothing (FR-3.d). */
function SurpriseActions({
  ideaId,
  saved,
  busy,
  onTry,
  onSave,
  onSkip,
  children,
}: SurpriseActionsProps) {
  const t = useLanguage().language.messages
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
        {t.today.tryIt}
      </button>
      {saved ? (
        <p className="quiet-text">{t.today.savedForLater}</p>
      ) : (
        <button
          type="button"
          className="quiet-button"
          disabled={busy}
          onClick={() => {
            onSave(ideaId)
          }}
        >
          {t.today.saveForLater}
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
        {t.today.skip}
      </button>
      {children}
    </div>
  )
}
