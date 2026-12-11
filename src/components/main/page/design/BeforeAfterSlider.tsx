import { KeyboardEvent, PointerEvent, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronsLeftRight } from 'lucide-react'

interface BeforeAfterSliderProps {
  before: string
  after: string
  beforeLabel: string
  afterLabel: string
  background?: string
}

const clamp = (value: number) => Math.min(100, Math.max(0, value))

/**
 * Two images stacked; the divider reveals "after" on the left side.
 * Drag with mouse or touch anywhere on the image (vertical scroll still works
 * on touch), or focus the handle and use the arrow keys / Home / End.
 */
export const BeforeAfterSlider = ({ before, after, beforeLabel, afterLabel, background }: BeforeAfterSliderProps) => {
  const { t } = useTranslation('design')
  const frameRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const [position, setPosition] = useState(50)

  const fromPointer = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    setPosition(clamp(((clientX - rect.left) / rect.width) * 100))
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    fromPointer(event.clientX)
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) fromPointer(event.clientX)
  }
  const stopDragging = () => {
    dragging.current = false
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 5
    const next: Record<string, number> = {
      ArrowLeft: position - step,
      ArrowDown: position - step,
      ArrowRight: position + step,
      ArrowUp: position + step,
      Home: 0,
      End: 100
    }
    if (event.key in next) {
      event.preventDefault()
      setPosition(clamp(next[event.key]))
    }
  }

  return (
    <div
      ref={frameRef}
      className="relative aspect-[16/10] w-full touch-pan-y select-none overflow-hidden"
      style={{ background: background || '#FFFFFF' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
    >
      <img src={before} alt={beforeLabel} draggable={false} className="absolute inset-0 h-full w-full object-contain p-[8%]" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)`, background: background || '#FFFFFF' }}>
        <img src={after} alt={afterLabel} draggable={false} className="absolute inset-0 h-full w-full object-contain p-[8%]" />
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#0A0B13]/80 px-3 py-1 font-mono text-xs text-white">{afterLabel}</span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#0A0B13]/80 px-3 py-1 font-mono text-xs text-white">{beforeLabel}</span>

      <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-accent" style={{ left: `${position}%` }} />
      <div
        role="slider"
        tabIndex={0}
        aria-label={t('beforeAfter.handle')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        aria-valuetext={t('beforeAfter.value', { value: Math.round(position) })}
        onKeyDown={onKeyDown}
        className="absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full bg-accent text-white shadow-[0_6px_24px_rgb(0_0_0/0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        style={{ left: `${position}%` }}
      >
        <ChevronsLeftRight className="h-5 w-5" aria-hidden />
      </div>
    </div>
  )
}
