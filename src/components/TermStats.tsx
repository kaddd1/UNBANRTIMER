import { useState } from 'react'
import type { CSSProperties } from 'react'
import { countdownConfig } from '../config/countdown'
import { alignedTo, useTicker } from '../hooks/useTicker'
import { pluralizeRussian } from '../lib/pluralizeRussian'
import { DAY_FORMS, formatDays, formatProgress, getTermDays, getTermStats } from '../lib/term'
import type { Term, TermDay } from '../lib/term'
import { formatZonedMoment } from '../lib/zonedTime'
import { SectionHeading } from './SectionHeading'
import './TermStats.css'

const HOURS_FORMS = ['час', 'часа', 'часов'] as const
const toMinute = alignedTo(60_000)
const numberFormat = new Intl.NumberFormat('ru-RU')

function chunk<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size))
}

function describeDay(day: TermDay, totalDays: number) {
  const { shortDate, weekday } = formatZonedMoment(day.start, countdownConfig.timeZone)
  const status = day.state === 'served' ? 'отбыт' : day.state === 'current' ? 'сегодня' : 'впереди'
  return `День ${day.number} из ${totalDays} · ${shortDate}, ${weekday} · ${status}`
}

export function TermStats({ term }: { term: Term }) {
  // Minute resolution is plenty for day-level stats; also wake exactly at release.
  const { now } = useTicker((current) => (current < term.end ? Math.min(toMinute(current), term.end - current) : null))
  const [hovered, setHovered] = useState<number | null>(null)

  const stats = getTermStats(term, now)
  const days = getTermDays(term, now)
  const percent = formatProgress(stats.progress)
  const current = days.find((day) => day.state === 'current')
  const focused = hovered === null ? current : days[hovered]
  const start = formatZonedMoment(term.start, countdownConfig.timeZone)
  const end = formatZonedMoment(term.end, countdownConfig.timeZone)

  const readout = focused
    ? describeDay(focused, stats.totalDays)
    : stats.progress >= 100
      ? `Все ${formatDays(stats.totalDays)} отбыты`
      : `Срок начнётся ${start.shortDate}`

  const figures = [
    { label: 'Отбыто', value: stats.servedDays, unit: pluralizeRussian(stats.servedDays, DAY_FORMS) },
    { label: 'Осталось', value: stats.remainingDays, unit: pluralizeRussian(stats.remainingDays, DAY_FORMS) },
    { label: 'До звонка', value: stats.remainingHours, unit: pluralizeRussian(stats.remainingHours, HOURS_FORMS) },
  ]

  return (
    <section id="stats" className="section" aria-labelledby="stats-title">
      <SectionHeading
        id="stats-title"
        index="02"
        eyebrow="Статистика"
        title="Ход"
        accent="срока"
        aside={<span className="label">Обновляется каждую минуту</span>}
      />

      <div className="stats reveal">
        <div className="stats__summary">
          <p className="label">Срок отбыт</p>
          <p className="stats__percent">{percent}</p>
          <div
            className="meter"
            role="progressbar"
            aria-label="Срок отбыт"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Number(stats.progress.toFixed(2))}
            aria-valuetext={percent}
            style={{ '--value': stats.progress / 100 } as CSSProperties}
          >
            <span className="meter__fill" />
          </div>
          <div className="stats__range label">
            <span>{start.numericDate}</span>
            <span>{end.numericDate}</span>
          </div>
        </div>

        <dl className="stats__figures">
          {figures.map((figure) => (
            <div key={figure.label} className="stats__figure">
              <dt className="label">{figure.label}</dt>
              <dd>
                <span className="stats__value">{numberFormat.format(figure.value)}</span>
                <span className="stats__unit">{figure.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <figure className="tally reveal">
        <figcaption className="tally__caption">
          <span className="label">Зарубки на стене</span>
          <span className="tally__readout label" aria-hidden="true">{readout}</span>
          <span className="sr-only">
            {`Отбыто ${stats.servedDays} из ${stats.totalDays} суток.`}
            {current ? ` Сегодня ${current.number}-й день срока.` : ''}
          </span>
        </figcaption>

        <div className="tally__groups" aria-hidden="true" onPointerLeave={() => setHovered(null)}>
          {chunk(days, 5).map((group, groupIndex) => (
            <div
              key={groupIndex}
              className="tally__group"
              data-size={group.length}
              style={{ '--group': groupIndex } as CSSProperties}
            >
              {group.map((day, index) => (
                <span
                  key={day.number}
                  className={`tally__mark${index === 4 ? ' tally__mark--strike' : ''}`}
                  data-state={day.state}
                  data-hovered={hovered === day.number - 1 || undefined}
                  style={{ '--fill': day.fill } as CSSProperties}
                  onPointerEnter={() => setHovered(day.number - 1)}
                />
              ))}
            </div>
          ))}
        </div>

        <ul className="tally__legend label" aria-hidden="true">
          <li data-state="served">Отбыто</li>
          <li data-state="current">Сегодня</li>
          <li data-state="ahead">Впереди</li>
        </ul>
      </figure>
    </section>
  )
}
