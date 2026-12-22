import { getCountdown, getNextTickDelay } from '../lib/countdown'
import { useTicker } from './useTicker'

export function useCountdown(targetTime: number) {
  // Wake exactly when the displayed second changes, so the countdown stays in
  // phase with the wall clock instead of lagging by the page-load offset.
  const { now } = useTicker((current) => (current < targetTime ? getNextTickDelay(targetTime, current) : null))
  return { ...getCountdown(targetTime, now), now }
}
