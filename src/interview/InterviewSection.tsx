import { useLanguage } from '../i18n/context.ts'
import { hrefFor, INTERVIEW_PLACE } from '../shell/places.ts'

/** Settings: the interview can be taken, retaken or changed at any time (FR-1.c). */
export function InterviewSection() {
  const { interview } = useLanguage().language.messages
  return (
    <section aria-labelledby="interview-heading" className="interview-section">
      <h3 id="interview-heading">{interview.settingsHeading}</h3>
      <p>{interview.settingsIntro}</p>
      <a className="quiet-button link-button" href={hrefFor(INTERVIEW_PLACE)}>
        {interview.change}
      </a>
    </section>
  )
}
