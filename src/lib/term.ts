import { pluralizeRussian } from './pluralizeRussian.ts'

export const DAY_MS = 86_400_000
const HOUR_MS = 3_600_000
export const DAY_FORMS = ['сутки', 'суток', 'суток'] as const

export interface Term {
  start: number
  end: number
}

export function parseTerm(startsAt: string, endsAt: string): Term {
  const start = Date.parse(startsAt)
  const end = Date.parse(endsAt)
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) {
    throw new Error(`Invalid term: ${startsAt} – ${endsAt}`)
  }
  return { start, end }
}

export function getTermLengthInDays({ start, end }: Term): number {
  return Math.ceil((end - start) / DAY_MS)
}

/** «1 сутки», «3 суток», «90 суток». */
export function formatDays(count: number): string {
  return `${count} ${pluralizeRussian(count, DAY_FORMS)}`
}

export function getTermProgress({ start, end }: Term, now: number): number {
  if (!Number.isFinite(now)) throw new Error('Term progress requires a valid timestamp')
  return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100))
}

/** Two decimals with a Russian decimal comma; never shows 100 before the deadline. */
export function formatProgress(progress: number): string {
  const shown = progress < 100 ? Math.min(progress, 99.99) : 100
  return `${shown.toFixed(2).replace('.', ',')}%`
}

export interface TermStats {
  totalDays: number
  servedDays: number
  remainingDays: number
  remainingHours: number
  progress: number
}

export function getTermStats(term: Term, now: number): TermStats {
  const length = term.end - term.start
  const elapsed = Math.min(length, Math.max(0, now - term.start))
  const totalDays = getTermLengthInDays(term)
  const servedDays = Math.floor(elapsed / DAY_MS)

  return {
    totalDays,
    servedDays,
    remainingDays: totalDays - servedDays,
    remainingHours: Math.ceil((length - elapsed) / HOUR_MS),
    progress: getTermProgress(term, now),
  }
}

export type DayState = 'served' | 'current' | 'ahead'

export interface TermDay {
  /** 1-based day number within the term. */
  number: number
  start: number
  state: DayState
  /** Share of the day already served, 0…1. */
  fill: number
}

export function getTermDays(term: Term, now: number): TermDay[] {
  return Array.from({ length: getTermLengthInDays(term) }, (_, index) => {
    const start = term.start + index * DAY_MS
    const end = Math.min(term.end, start + DAY_MS)
    const fill = Math.min(1, Math.max(0, (now - start) / (end - start)))
    const state: DayState = now >= end ? 'served' : now >= start ? 'current' : 'ahead'
    return { number: index + 1, start, state, fill }
  })
}
