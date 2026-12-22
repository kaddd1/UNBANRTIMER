import { useEffect } from 'react'
import type { RefObject } from 'react'

interface TiltOptions {
  /** Maximum rotation in degrees at the card edges. */
  maxTilt?: number
  /** Smoothing time constant in milliseconds; larger feels heavier. */
  smoothing?: number
}

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/**
 * Tilts an element toward the cursor and exposes the light position as CSS
 * custom properties (--tilt-x, --tilt-y as unitless degrees, --light-x, --light-y in px,
 * --light-on 0…1). Values are written straight to the element from a rAF loop,
 * so pointer movement never re-renders React.
 *
 * The listener element must not be transformed itself: its rect is the frame of
 * reference, and measuring a rotating element would feed back into the motion.
 */
export function useTilt(ref: RefObject<HTMLElement | null>, { maxTilt = 8, smoothing = 110 }: TiltOptions = {}) {
  useEffect(() => {
    if (!ref.current) return
    const element: HTMLElement = ref.current
    if (!window.matchMedia(FINE_POINTER).matches || window.matchMedia(REDUCED_MOTION).matches) return

    const current = { x: 0, y: 0, lightX: 0, lightY: 0, light: 0 }
    const target = { ...current }
    let rect: DOMRect | null = null
    let frame = 0
    let lastTime = 0

    function render(time: number) {
      const dt = lastTime ? Math.min(64, time - lastTime) : 16
      lastTime = time
      // Exponential smoothing that behaves the same at 60 Hz and 144 Hz.
      const blend = 1 - Math.exp(-dt / smoothing)
      let moving = false

      for (const key of Object.keys(current) as (keyof typeof current)[]) {
        const delta = target[key] - current[key]
        current[key] += delta * blend
        if (Math.abs(delta) > 0.01) moving = true
      }

      element.style.setProperty('--tilt-x', current.x.toFixed(3))
      element.style.setProperty('--tilt-y', current.y.toFixed(3))
      element.style.setProperty('--light-x', `${current.lightX.toFixed(1)}px`)
      element.style.setProperty('--light-y', `${current.lightY.toFixed(1)}px`)
      element.style.setProperty('--light-on', current.light.toFixed(3))

      if (moving) {
        frame = requestAnimationFrame(render)
      } else {
        frame = 0
        lastTime = 0
      }
    }

    function wake() {
      if (!frame) frame = requestAnimationFrame(render)
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      rect ??= element.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width
      const py = (event.clientY - rect.top) / rect.height
      target.x = (0.5 - py) * 2 * maxTilt
      target.y = (px - 0.5) * 2 * maxTilt
      target.lightX = px * rect.width
      target.lightY = py * rect.height
      target.light = 1
      wake()
    }

    function onPointerLeave() {
      target.x = 0
      target.y = 0
      target.light = 0
      wake()
    }

    function invalidateRect() {
      rect = null
    }

    element.addEventListener('pointermove', onPointerMove)
    element.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('scroll', invalidateRect, { passive: true })
    window.addEventListener('resize', invalidateRect)
    return () => {
      cancelAnimationFrame(frame)
      element.removeEventListener('pointermove', onPointerMove)
      element.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('scroll', invalidateRect)
      window.removeEventListener('resize', invalidateRect)
    }
  }, [ref, maxTilt, smoothing])
}
