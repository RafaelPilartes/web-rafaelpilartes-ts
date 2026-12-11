import { KeyboardEvent, PointerEvent, useCallback, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from 'framer-motion'
import { BrandLogo } from '@/components/common/BrandLogo'

/** Lanyard length at rest (px) and the physics constants of the badge. */
const ROPE = 150
const GRAVITY = 0.55
const STIFFNESS = 0.09
const DAMPING = 0.975
const MAX_STRETCH = 2.1

type Vec = { x: number; y: number }

/**
 * A conference badge hanging from a lanyard. Drag it (mouse or touch) and let
 * go: it springs back and swings until it settles. The animation loop only
 * runs while the badge moves. Keyboard: Enter/Space give it a push.
 * With reduced motion it just hangs still.
 */
export const HangingBadge = ({ photo }: { photo: string }) => {
  const { t } = useTranslation('about')
  const reduceMotion = useReducedMotion()
  const cardRef = useRef<HTMLButtonElement>(null)
  const strapRef = useRef<SVGPathElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  const pos = useRef<Vec>({ x: 0, y: ROPE })
  const vel = useRef<Vec>({ x: 0, y: 0 })
  const drag = useRef<{ offset: Vec; last: Vec } | null>(null)
  const frame = useRef(0)

  const draw = useCallback(() => {
    const { x, y } = pos.current
    const angle = Math.atan2(x, y) // 0 when hanging straight down
    const length = Math.hypot(x, y)
    if (cardRef.current) {
      cardRef.current.style.transform = `translate(calc(-50% + ${x}px), ${y}px) rotate(${(-angle * 180) / Math.PI}deg)`
    }
    if (strapRef.current) {
      // A slack strap sags sideways a little; a stretched one is straight.
      const slack = Math.max(0, ROPE - length) * 0.6
      const midX = x / 2 + slack
      const midY = y / 2
      strapRef.current.setAttribute('d', `M0 0 Q${midX} ${midY} ${x} ${y}`)
    }
  }, [])

  const step = useCallback(() => {
    const p = pos.current
    const v = vel.current
    if (!drag.current) {
      const length = Math.hypot(p.x, p.y) || 1
      const stretch = length - ROPE
      // The strap only pulls when it is taut.
      const pull = stretch > 0 ? stretch * STIFFNESS : 0
      v.x += (-p.x / length) * pull
      v.y += (-p.y / length) * pull + GRAVITY
      v.x *= DAMPING
      v.y *= DAMPING
      p.x += v.x
      p.y += v.y
      // Never above the anchor.
      if (p.y < 20) {
        p.y = 20
        v.y = Math.abs(v.y) * 0.3
      }
    }
    draw()
    const resting = !drag.current && Math.abs(v.x) + Math.abs(v.y) < 0.02 && Math.abs(Math.hypot(p.x, p.y) - (ROPE + GRAVITY / STIFFNESS)) < 0.6
    frame.current = resting ? 0 : requestAnimationFrame(step)
  }, [draw])

  const wake = useCallback(() => {
    if (!frame.current && !reduceMotion) frame.current = requestAnimationFrame(step)
  }, [reduceMotion, step])

  useEffect(() => {
    pos.current = { x: 0, y: ROPE + GRAVITY / STIFFNESS }
    draw()
    return () => cancelAnimationFrame(frame.current)
  }, [draw])

  const toStage = (event: PointerEvent): Vec => {
    const rect = stageRef.current?.getBoundingClientRect()
    return { x: event.clientX - (rect ? rect.left + rect.width / 2 : 0), y: event.clientY - (rect?.top ?? 0) }
  }

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (reduceMotion) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = toStage(event)
    drag.current = { offset: { x: point.x - pos.current.x, y: point.y - pos.current.y }, last: point }
    vel.current = { x: 0, y: 0 }
    wake()
  }

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return
    const point = toStage(event)
    let next = { x: point.x - drag.current.offset.x, y: point.y - drag.current.offset.y }
    const length = Math.hypot(next.x, next.y)
    const max = ROPE * MAX_STRETCH
    if (length > max) next = { x: (next.x / length) * max, y: (next.y / length) * max }
    vel.current = { x: next.x - pos.current.x, y: next.y - pos.current.y }
    pos.current = next
    drag.current.last = point
  }

  const release = () => {
    drag.current = null
    wake()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (reduceMotion || (event.key !== 'Enter' && event.key !== ' ')) return
    event.preventDefault()
    vel.current = { x: (Math.random() > 0.5 ? 1 : -1) * 9, y: 6 }
    wake()
  }

  return (
    <div ref={stageRef} className="relative mx-auto h-[540px] w-full max-w-[320px] sm:h-[580px]">
      {/* Anchor and lanyard */}
      <svg aria-hidden className="pointer-events-none absolute left-1/2 top-0 overflow-visible" width="1" height="1">
        <path ref={strapRef} d={`M0 0 L0 ${ROPE}`} fill="none" stroke="rgb(var(--color-accent))" strokeWidth={14} strokeLinecap="round" />
        <circle cx={0} cy={0} r={7} fill="rgb(var(--color-surface))" stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
      </svg>

      <button
        ref={cardRef}
        type="button"
        aria-label={t('badge.label')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={onKeyDown}
        className="absolute left-1/2 top-0 w-[230px] origin-top cursor-grab touch-none select-none rounded-[22px] border border-white/15 bg-[#14151F] p-4 pt-9 text-left shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] will-change-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent active:cursor-grabbing sm:w-[250px]"
        style={{ transform: `translate(-50%, ${ROPE}px)` }}
      >
        {/* Clip and slot */}
        <span aria-hidden className="absolute left-1/2 top-3 h-2.5 w-14 -translate-x-1/2 rounded-full bg-[#0A0B13] ring-1 ring-white/10" />
        <img src={photo} alt="" draggable={false} className="aspect-[4/5] w-full rounded-xl object-cover" />
        <span className="mt-4 block text-lg font-semibold leading-tight text-white">Rafael Pilartes</span>
        <span className="mt-1 block font-mono text-xs text-white/55">{t('badge.role')}</span>
        <span className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
          <BrandLogo variant="wordmark" surface="dark" height={24} alt="" />
          <span aria-hidden className="h-4 w-2 -skew-x-[20deg] bg-accent" />
        </span>
      </button>
    </div>
  )
}
