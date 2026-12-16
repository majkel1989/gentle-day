import { hrefFor, INTERVIEW_PLACE } from '../shell/places.ts'

/** Settings: the interview can be taken, retaken or changed at any time (FR-1.c). */
export function InterviewSection() {
  return (
    <section aria-labelledby="interview-heading" className="interview-section">
      <h3 id="interview-heading">Your answers</h3>
      <p>
        A few optional questions about what you enjoy, your energy and your
        time. They help the ideas fit you.
      </p>
      <a className="quiet-button link-button" href={hrefFor(INTERVIEW_PLACE)}>
        Change your answers
      </a>
    </section>
  )
}
