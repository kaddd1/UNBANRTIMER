import { useState } from 'react'

function Digit({ value }: { value: string }) {
  const [shown, setShown] = useState({ current: value, previous: null as string | null, turn: 0 })

  // Derive the outgoing digit during render so both glyphs animate in the same frame.
  if (shown.current !== value) {
    setShown({ current: value, previous: shown.current, turn: shown.turn + 1 })
  }

  return (
    <span className="digit">
      {shown.previous !== null && (
        <span key={`out-${shown.turn}`} className="digit__glyph digit__glyph--out">{shown.previous}</span>
      )}
      <span key={`in-${shown.turn}`} className={`digit__glyph${shown.turn ? ' digit__glyph--in' : ''}`}>
        {shown.current}
      </span>
    </span>
  )
}

interface RollingNumberProps {
  value: number
  minDigits?: number
}

/** Fixed-width digits that roll when they change; positions are keyed from the right. */
export function RollingNumber({ value, minDigits = 2 }: RollingNumberProps) {
  const digits = String(value).padStart(minDigits, '0').split('')

  return (
    <span className="rolling-number" aria-hidden="true">
      {digits.map((digit, index) => (
        <Digit key={digits.length - index} value={digit} />
      ))}
    </span>
  )
}
