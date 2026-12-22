import { countdownConfig } from '../config/countdown'
import { useCountdown } from '../hooks/useCountdown'
import { formatDays, getTermLengthInDays } from '../lib/term'
import type { Term } from '../lib/term'
import { CountdownCard } from './CountdownCard'
import { ReleaseCard } from './ReleaseCard'
import './CountdownSection.css'

export function CountdownSection({ term }: { term: Term }) {
  const countdown = useCountdown(term.end)
  const done = countdown.isComplete
  const length = formatDays(getTermLengthInDays(term))

  return (
    <section id="countdown" className="hero" aria-labelledby="hero-title" data-complete={done}>
      <div className="hero__meta">
        <span className="label"><span className="accent">//</span> VALORANT · строгий режим</span>
        <span className="status-badge label">
          <span className="signal-dot" aria-hidden="true" />
          {done ? 'Освобождён' : 'Отбывает наказание'}
        </span>
      </div>

      <div className="hero__layout">
        <h1 id="hero-title" className="hero__title">
          {done ? <>Срок отмотан. <em>Я на воле.</em></> : <>Мотаю <em>срок</em></>}
        </h1>
        <p className="hero__lead">
          {done
            ? `${length} позади. Братва, я вернулся.`
            : `${length} строгого режима. За хорошее поведение не скостят.`}
        </p>
        <div className="hero__countdown">
          <CountdownCard countdown={countdown} />
        </div>
        <div className="hero__release">
          <ReleaseCard releaseAt={term.end} timeZone={countdownConfig.timeZone} city={countdownConfig.city} />
        </div>
      </div>

      <p className="hero__closing label">
        <span aria-hidden="true">+</span>От звонка до звонка. Без права на УДО.<span aria-hidden="true">+</span>
      </p>
    </section>
  )
}
