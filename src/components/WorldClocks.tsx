import { useState } from 'react'
import type { CSSProperties } from 'react'
import { alignedTo, useTicker } from '../hooks/useTicker'
import { formatZonedMoment, getClockReading } from '../lib/zonedTime'
import type { ClockReading } from '../lib/zonedTime'
import { SectionHeading } from './SectionHeading'
import './WorldClocks.css'

const cities = [
  { name: 'Ташкент', timeZone: 'Asia/Tashkent' },
  { name: 'Лондон', timeZone: 'Europe/London' },
] as const

const toSecond = alignedTo(1000)
const HANDS = ['hour', 'minute', 'second'] as const

type HandStyle = CSSProperties & { '--start-angle': string; '--current-angle': string }

/**
 * Hands sweep with a CSS animation that starts from the angles at mount, so they
 * move continuously instead of jumping once per tick. The parent remounts the
 * face (via key) after a resync or an offset change to restart from the truth.
 * With reduced motion the animation is off and --current-angle steps each tick.
 */
function ClockFace({ angles }: { angles: ClockReading['angles'] }) {
  const [initial] = useState(angles)

  return (
    <svg className="clock-face" viewBox="0 0 320 320" aria-hidden="true">
      <circle className="clock-face__rim" cx="160" cy="160" r="148" />
      {Array.from({ length: 60 }, (_, index) => (
        <line
          key={index}
          className={index % 5 === 0 ? 'clock-face__tick clock-face__tick--major' : 'clock-face__tick'}
          data-north={index === 0 || undefined}
          x1="160"
          y1="26"
          x2="160"
          y2={index % 5 === 0 ? 40 : 32}
          transform={`rotate(${index * 6} 160 160)`}
        />
      ))}
      <g className="clock-face__numerals">
        <text x="160" y="62">12</text>
        <text x="258" y="160">3</text>
        <text x="160" y="258">6</text>
        <text x="62" y="160">9</text>
      </g>
      {HANDS.map((hand) => (
        <g
          key={hand}
          className={`clock-face__hand clock-face__hand--${hand}`}
          style={{ '--start-angle': `${initial[hand]}deg`, '--current-angle': `${angles[hand]}deg` } as HandStyle}
        >
          {hand === 'hour' && <path d="M156 172V102l4-6 4 6v70Z" />}
          {hand === 'minute' && <path d="M158 176V60l2-4 2 4v116Z" />}
          {hand === 'second' && <line x1="160" y1="186" x2="160" y2="34" />}
        </g>
      ))}
      <circle className="clock-face__hub" cx="160" cy="160" r="5" />
    </svg>
  )
}

function formatDifference(minutes: number) {
  const hours = Math.floor(Math.abs(minutes) / 60)
  const rest = Math.abs(minutes) % 60
  return rest ? `${hours} ч ${rest} мин` : `${hours} ч`
}

export function WorldClocks({ releaseAt }: { releaseAt: number }) {
  const { now, epoch } = useTicker(toSecond)
  const readings = cities.map((city) => ({ ...city, reading: getClockReading(city.timeZone, now) }))
  const difference = readings[0].reading.offset.minutes - readings[1].reading.offset.minutes

  return (
    <section id="clocks" className="section" aria-labelledby="clocks-title">
      <SectionHeading
        id="clocks-title"
        index="04"
        eyebrow="Два города / один момент"
        title="Мировое"
        accent="время"
        aside={
          <span className="label">
            {difference === 0
              ? 'Часовые пояса совпадают'
              : `${readings[difference > 0 ? 0 : 1].name} впереди на ${formatDifference(difference)}`}
          </span>
        }
      />

      <div className="clocks">
        {readings.map(({ name, timeZone, reading }) => {
          const release = formatZonedMoment(releaseAt, timeZone)
          const [hours, minutes, seconds] = reading.digital.split(':')
          return (
            <article key={timeZone} className="clock reveal" aria-labelledby={`clock-${timeZone}`}>
              <ClockFace key={`${epoch}-${reading.offset.minutes}`} angles={reading.angles} />
              <div className="clock__readout">
                <div className="clock__row">
                  <h3 id={`clock-${timeZone}`} className="clock__city">{name}</h3>
                  <span className="label">{reading.offset.label}</span>
                </div>
                <time className="clock__digital" dateTime={reading.digital}>
                  {hours}<span className="clock__colon">:</span>{minutes}<span className="clock__colon">:</span>
                  <span className="clock__seconds">{seconds}</span>
                </time>
                <p className="clock__release label">
                  <span>Разбан</span>
                  <span className="clock__release-time">{release.shortDate}, {release.time}</span>
                </p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
