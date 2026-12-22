import { useEffect, useEffectEvent, useState } from 'react'

export interface Tick {
  now: number
  /** Increments whenever the clock is resynchronised (tab shown, window focused). */
  epoch: number
}

/**
 * Re-renders on a schedule computed from the current time. `getDelay` returns
 * the milliseconds until the next update, or `null` to stop ticking.
 *
 * Timers are paused while the tab is hidden and the clock is re-read when it
 * becomes visible again, so sleep, throttling or a system clock change never
 * leave a stale value on screen.
 */
export function useTicker(getDelay: (now: number) => number | null): Tick {
  const [tick, setTick] = useState<Tick>(() => ({ now: Date.now(), epoch: 0 }))
  const nextDelay = useEffectEvent(getDelay)

  useEffect(() => {
    let timeoutId: number | undefined

    function schedule(now: number) {
      const delay = nextDelay(now)
      if (delay !== null) timeoutId = window.setTimeout(update, delay)
    }

    function update() {
      const now = Date.now()
      setTick((current) => ({ ...current, now }))
      schedule(now)
    }

    function sync() {
      window.clearTimeout(timeoutId)
      if (document.visibilityState === 'hidden') return
      const now = Date.now()
      setTick((current) => ({ now, epoch: current.epoch + 1 }))
      schedule(now)
    }

    sync()
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('pageshow', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.clearTimeout(timeoutId)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pageshow', sync)
      window.removeEventListener('focus', sync)
    }
  }, [])

  return tick
}

/** Delay until the next multiple of `step` on the wall clock. */
export const alignedTo = (step: number) => (now: number) => step - (now % step)
