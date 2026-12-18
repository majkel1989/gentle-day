import { useId } from 'react'
import { useLanguage } from '../i18n/context.ts'
import type { AreaId } from '../library/areas.ts'
import { drawSky } from './sky.ts'

/** The things tried, as stars that gather by area (FR-7). */
export function NightSky({
  stars,
}: {
  stars: readonly (AreaId | undefined)[]
}) {
  const captionId = useId()
  const t = useLanguage().language.messages
  const { width, height, constellations, description } = drawSky(stars, t)

  return (
    <figure className="sky">
      <svg
        role="img"
        aria-labelledby={captionId}
        viewBox={`0 0 ${String(width)} ${String(height)}`}
      >
        {constellations.map((group) => (
          <g key={group.className} className={group.className}>
            {group.lines.map(({ from, to }, index) => (
              <line
                key={index}
                className="star-line"
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
              />
            ))}
            {group.stars.map((star, index) => (
              <path
                key={index}
                className="star"
                d={group.shape}
                fillRule="evenodd"
                transform={`translate(${String(star.x)} ${String(star.y)})`}
              />
            ))}
          </g>
        ))}
      </svg>
      <figcaption id={captionId} data-testid="sky-description">
        {description}
      </figcaption>
      {constellations.length > 0 && (
        <ul className="sky-legend" aria-label={t.sky.legend}>
          {constellations.map((group) => (
            <li key={group.className}>
              <svg
                className={group.className}
                viewBox="-5 -5 10 10"
                aria-hidden="true"
              >
                <path d={group.shape} fillRule="evenodd" />
              </svg>
              {group.label}
            </li>
          ))}
        </ul>
      )}
    </figure>
  )
}
