import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { profile } from '../config/countdown'
import { formatZonedMoment } from '../lib/zonedTime'
import './ReleaseCard.css'

interface ReleaseCardProps {
  releaseAt: number
  timeZone: string
  city: string
}

type CardState = 'front' | 'offer' | 'processing' | 'denied' | 'closing' | 'returning'

/** Must match --release-turn-duration in ReleaseCard.css. */
const TURN_MS = 1100
const REVIEW_MS = 850
const VERDICT_MS = 2500

export function ReleaseCard({ releaseAt, timeZone, city }: ReleaseCardProps) {
  const [state, setState] = useState<CardState>('front')
  const stateRef = useRef<CardState>('front')
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const focusTarget = useRef<'submit' | 'front' | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const frontButton = useRef<HTMLButtonElement>(null)
  const submitButton = useRef<HTMLButtonElement>(null)
  const backFace = useRef<HTMLDivElement>(null)
  const flipped = state === 'offer' || state === 'processing' || state === 'denied'
  const release = formatZonedMoment(releaseAt, timeZone)
  const petition = `Ходатайство № ${profile.caseNumber}`

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // The face being focused stays inert until the new state is committed,
  // so focus has to move after render rather than from a timer.
  useEffect(() => {
    if (focusTarget.current === 'submit' && state === 'offer') {
      submitButton.current?.focus({ preventScroll: true })
    } else if (focusTarget.current === 'front' && (state === 'closing' || state === 'returning')) {
      frontButton.current?.focus({ preventScroll: true })
    } else {
      return
    }
    focusTarget.current = null
  }, [state])

  const closeOnOutsidePointer = useEffectEvent((event: PointerEvent) => {
    if (!cardRef.current?.contains(event.target as Node)) returnToDate()
  })

  // Touch has no pointerleave, and iOS does not blur on taps outside the card.
  useEffect(() => {
    if (state !== 'offer') return
    document.addEventListener('pointerdown', closeOnOutsidePointer)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePointer)
  }, [state])

  function changeState(next: CardState) {
    stateRef.current = next
    setState(next)
  }

  function clearTimers() {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  function openPetition(moveFocus = false) {
    if (stateRef.current !== 'front' && stateRef.current !== 'closing') return
    clearTimers()
    // The front face is about to become inert; blur it now so that the resulting
    // focus loss is not mistaken for the user leaving the card.
    if (cardRef.current?.contains(document.activeElement)) (document.activeElement as HTMLElement).blur()
    focusTarget.current = moveFocus ? 'submit' : null
    changeState('offer')
  }

  function returnToDate() {
    clearTimers()
    focusTarget.current = cardRef.current?.contains(document.activeElement) ? 'front' : null
    changeState(stateRef.current === 'offer' ? 'closing' : 'returning')
    timers.current.push(setTimeout(() => changeState('front'), TURN_MS))
  }

  function submitPetition() {
    if (stateRef.current !== 'offer') return
    clearTimers()
    if (cardRef.current?.contains(document.activeElement)) backFace.current?.focus({ preventScroll: true })
    changeState('processing')
    timers.current.push(setTimeout(() => changeState('denied'), REVIEW_MS))
    timers.current.push(setTimeout(returnToDate, REVIEW_MS + VERDICT_MS))
  }

  return (
    <div
      ref={cardRef}
      className="release-card"
      data-state={state}
      data-flipped={flipped}
      role="group"
      aria-label="Дата освобождения и прошение на УДО"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') openPetition()
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse' && stateRef.current === 'offer'
          && !event.currentTarget.contains(document.activeElement)) returnToDate()
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && stateRef.current === 'offer') returnToDate()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && stateRef.current === 'offer') {
          event.preventDefault()
          returnToDate()
        }
      }}
    >
      <div className="release-card__rotator">
        <span className="release-card__edge release-card__edge--left" aria-hidden="true" />
        <span className="release-card__edge release-card__edge--right" aria-hidden="true" />
        <span className="release-card__edge release-card__edge--top" aria-hidden="true" />
        <span className="release-card__edge release-card__edge--bottom" aria-hidden="true" />

        <div className="release-card__face release-card__front" inert={flipped} aria-hidden={flipped}>
          <button
            ref={frontButton}
            type="button"
            className="release-card__open"
            aria-label={`Дата освобождения: ${release.date}, ${release.time}, ${city}, ${release.offset}. Открыть прошение на УДО`}
            onClick={() => openPetition(true)}
          />
          <p className="release-card__heading label">
            <span className="signal-dot accent" aria-hidden="true" />
            Дата освобождения
          </p>
          <time className="release-card__date" dateTime={new Date(releaseAt).toISOString()}>
            <span>{release.date}</span>
            <span className="release-card__time">{release.time}</span>
          </time>
          <p className="release-card__zone label">
            <span>{city}</span>
            <span className="release-card__offset">{release.offset}</span>
          </p>
          <span className="release-card__hint label" aria-hidden="true">Прошение на УДО →</span>
        </div>

        <div
          ref={backFace}
          className="release-card__face release-card__back"
          inert={!flipped}
          aria-hidden={!flipped}
          tabIndex={-1}
          aria-label="Рассмотрение прошения на УДО"
        >
          {state === 'offer' || state === 'front' || state === 'closing' ? (
            <div key="offer" className="release-card__screen">
              <span className="label">{petition}</span>
              <h2>Проситься на волю?</h2>
              <p>Подать прошение об условно-досрочном освобождении</p>
              <button ref={submitButton} type="button" className="release-card__submit" onClick={submitPetition}>
                Подать прошение <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : state === 'processing' ? (
            <div key="processing" className="release-card__screen">
              <span className="label">{petition} · на рассмотрении</span>
              <h2>Прошение рассматривается…</h2>
              <span className="release-card__progress" aria-hidden="true"><i /></span>
            </div>
          ) : (
            <div key="denial" className="release-card__screen release-card__denial">
              <span className="label">{petition} · решение вынесено</span>
              <h2>В УДО отказано</h2>
              <p>Отбывайте срок полностью.</p>
            </div>
          )}
        </div>
      </div>
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {state === 'processing' ? 'Прошение рассматривается.' : state === 'denied' ? 'В УДО отказано. Отбывайте срок полностью.' : ''}
      </span>
    </div>
  )
}
