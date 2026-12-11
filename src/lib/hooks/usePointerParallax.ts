import { RefObject, useEffect } from 'react'

/**
 * Writes the pointer position inside `ref` as CSS variables, eased with rAF:
 * --px / --py in [-1, 1] (for layer offsets) and --lx / --ly in % (for the light).
 * Only runs on devices with a fine pointer that can hover and when the user
 * has not asked for reduced motion; otherwise the variables keep their CSS defaults.
 */
export function usePointerParallax(ref: RefObject<HTMLElement>, easing = 0.08) {
  useEffect(() => {
    const element = ref.current
    if (!element) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reducedMotion.matches) return

    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let frame = 0

    const render = () => {
      current.x += (target.x - current.x) * easing
      current.y += (target.y - current.y) * easing
      element.style.setProperty('--px', current.x.toFixed(4))
      element.style.setProperty('--py', current.y.toFixed(4))
      element.style.setProperty('--lx', `${((current.x + 1) * 50).toFixed(2)}%`)
      element.style.setProperty('--ly', `${((current.y + 1) * 50).toFixed(2)}%`)

      const settled = Math.abs(target.x - current.x) < 0.001 && Math.abs(target.y - current.y) < 0.001
      frame = settled ? 0 : requestAnimationFrame(render)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render)
    }

    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect()
      const clamp = (value: number) => Math.max(-1, Math.min(1, value))
      target.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1)
      target.y = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1)
      schedule()
    }

    const onLeave = () => {
      target.x = 0
      target.y = 0
      schedule()
    }

    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerleave', onLeave)
    return () => {
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
    }
  }, [ref, easing])
}
