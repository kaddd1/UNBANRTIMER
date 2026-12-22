import { useRef } from 'react'
import { useTilt } from '../hooks/useTilt'
import type { Countdown } from '../lib/countdown'
import { pluralizeRussian } from '../lib/pluralizeRussian'
import { RollingNumber } from './RollingNumber'
import './CountdownCard.css'

const units = [
  { key: 'days', forms: ['день', 'дня', 'дней'] },
  { key: 'hours', forms: ['час', 'часа', 'часов'] },
  { key: 'minutes', forms: ['минута', 'минуты', 'минут'] },
  { key: 'seconds', forms: ['секунда', 'секунды', 'секунд'] },
] as const

export function CountdownCard({ countdown }: { countdown: Countdown }) {
  const ref = useRef<HTMLDivElement>(null)
  useTilt(ref, { maxTilt: 5 })

  return (
    <div ref={ref} className="tilt-card" data-complete={countdown.isComplete}>
      <div className="tilt-card__shadow" aria-hidden="true" />
      <div className="tilt-card__body">
        <div className="tilt-card__slab" aria-hidden="true" />
        <div className="tilt-card__plate" aria-hidden="true">
          <span className="tilt-card__glare" />
        </div>
        <div className="tilt-card__content">
          <p className="sr-only" role="status">
            {countdown.isComplete
              ? 'Расчётная дата наступила. Таймер не проверяет фактический статус блокировки.'
              : 'Обратный отсчёт до расчётной даты освобождения в VALORANT.'}
          </p>

          <div className="countdown__caption label tilt-card__layer--near">
            <span>{countdown.isComplete ? 'Расчётный срок завершён' : 'До выхода на волю'}</span>
            {!countdown.isComplete && <span className="countdown__legend" aria-hidden="true">Д : Ч : М : С</span>}
          </div>

          {countdown.isComplete ? (
            <div className="countdown__freedom tilt-card__layer--far">
              <h2>Свобода</h2>
              <p>Таймер завершён. Фактический статус бана проверяй в игре.</p>
            </div>
          ) : (
            <div role="timer" aria-live="off" aria-label="Оставшееся время">
              <dl className="countdown__grid">
                {units.map((unit, index) => {
                  const value = countdown[unit.key]
                  return (
                    <div key={unit.key} className="countdown__unit" data-unit={unit.key}>
                      <dt className="countdown__label label">
                        <span className="countdown__index" aria-hidden="true">0{index + 1}</span>
                        {pluralizeRussian(value, unit.forms)}
                      </dt>
                      <dd className="countdown__value tilt-card__layer--far">
                        <span className="sr-only">{value}</span>
                        <RollingNumber value={value} />
                      </dd>
                    </div>
                  )
                })}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
