const formatters = new Map<string, Intl.DateTimeFormat>()

function getFormatter(locale: string, timeZone: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale}|${timeZone}|${JSON.stringify(options)}`
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone })
    formatters.set(key, formatter)
  }
  return formatter
}

function getParts(
  timestamp: number,
  timeZone: string,
  options: Intl.DateTimeFormatOptions,
  locale = 'ru-RU',
) {
  const parts = getFormatter(locale, timeZone, options).formatToParts(timestamp)
  return (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ''
}

export interface UtcOffset {
  label: string
  minutes: number
}

export function getUtcOffset(timeZone: string, timestamp: number): UtcOffset {
  const raw = getParts(timestamp, timeZone, { timeZoneName: 'longOffset' }, 'en-GB')('timeZoneName')
  const match = /([+-])(\d{2}):(\d{2})/.exec(raw)
  if (!match) return { label: 'UTC+00:00', minutes: 0 }
  const [, sign, hours, minutes] = match
  return {
    label: `UTC${sign}${hours}:${minutes}`,
    minutes: (sign === '-' ? -1 : 1) * (Number(hours) * 60 + Number(minutes)),
  }
}

export interface ZonedMoment {
  /** «10 января 2027» */
  date: string
  /** «10 янв» */
  shortDate: string
  /** «10.01.2027» */
  numericDate: string
  /** «сб» */
  weekday: string
  /** «00:00» */
  time: string
  offset: string
}

export function formatZonedMoment(timestamp: number, timeZone: string): ZonedMoment {
  const long = getParts(timestamp, timeZone, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'short' })
  const short = getParts(timestamp, timeZone, { day: 'numeric', month: 'short' })
  const numeric = getParts(timestamp, timeZone, { day: '2-digit', month: '2-digit', year: 'numeric' })
  const clock = getParts(timestamp, timeZone, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

  return {
    date: `${long('day')} ${long('month')} ${long('year')}`,
    shortDate: `${short('day')} ${short('month').replace('.', '')}`,
    numericDate: `${numeric('day')}.${numeric('month')}.${numeric('year')}`,
    weekday: long('weekday'),
    time: `${clock('hour')}:${clock('minute')}`,
    offset: getUtcOffset(timeZone, timestamp).label,
  }
}

export interface ClockReading {
  digital: string
  offset: UtcOffset
  angles: { hour: number; minute: number; second: number }
}

export function getClockReading(timeZone: string, timestamp: number): ClockReading {
  const part = getParts(
    timestamp,
    timeZone,
    { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' },
    'en-GB',
  )
  const hour = part('hour')
  const minute = part('minute')
  const second = part('second')

  // Fractional seconds keep the analog hands moving between digital ticks.
  const seconds = Number(second) + (timestamp % 1000) / 1000
  const minutes = Number(minute) + seconds / 60
  const hours = (Number(hour) % 12) + minutes / 60

  return {
    digital: `${hour}:${minute}:${second}`,
    offset: getUtcOffset(timeZone, timestamp),
    angles: { hour: hours * 30, minute: minutes * 6, second: seconds * 6 },
  }
}
