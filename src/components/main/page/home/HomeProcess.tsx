import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue
} from 'framer-motion'
import {
  MessagesSquare,
  FileText,
  PenTool,
  GitBranch,
  Rocket,
  type LucideIcon
} from 'lucide-react'
import { cn } from '@/lib/tailwind-merge'

type Step = { title: string; content: string }

const STEP_ICONS: LucideIcon[] = [MessagesSquare, FileText, PenTool, GitBranch, Rocket]

type Point = { x: number; y: number }

/**
 * Zig-zag through the node centres: each segment is a cubic curve that leaves
 * one node going down and arrives at the next one from above, so the line
 * swings from side to side like an S.
 */
const buildZigzagPath = (points: Point[]) => {
  if (points.length < 2) return ''
  let d = `M${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1]
    const to = points[i]
    const bend = (to.y - from.y) * 0.6
    d += ` C${from.x} ${from.y + bend} ${to.x} ${to.y - bend} ${to.x} ${to.y}`
  }
  return d
}

/** Approximate length of each cubic segment (sampled), used to light the nodes. */
const segmentLengths = (points: Point[]) =>
  points.slice(1).map((to, index) => {
    const from = points[index]
    const bend = (to.y - from.y) * 0.6
    const c1 = { x: from.x, y: from.y + bend }
    const c2 = { x: to.x, y: to.y - bend }
    let length = 0
    let previous = from
    for (let step = 1; step <= 24; step++) {
      const t = step / 24
      const u = 1 - t
      const point = {
        x: u * u * u * from.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * to.x,
        y: u * u * u * from.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * to.y
      }
      length += Math.hypot(point.x - previous.x, point.y - previous.y)
      previous = point
    }
    return length
  })

/**
 * The wine line, drawn with stroke-dashoffset (pathLength="1", so the offset
 * maps straight to scroll progress). The SVG uses pixel coordinates measured
 * from the nodes, so the stroke never stretches.
 */
const ZigzagLine = ({ d, width, height, progress }: { d: string; width: number; height: number; progress: MotionValue<number> }) => {
  const dashOffset = useTransform(progress, value => 1 - value)
  if (!d) return null

  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
    >
      <path d={d} className="stroke-white/10" strokeWidth={2} fill="none" strokeLinecap="round" />
      <motion.path
        d={d}
        pathLength={1}
        strokeDasharray="1 1"
        style={{ strokeDashoffset: dashOffset }}
        className="stroke-accent"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}

const StepNode = ({
  step,
  index,
  active,
  nodeRef
}: {
  step: Step
  index: number
  active: boolean
  nodeRef: (element: HTMLDivElement | null) => void
}) => {
  const Icon = STEP_ICONS[index] ?? MessagesSquare
  const number = String(index + 1).padStart(2, '0')
  const isRight = index % 2 === 1

  // md+: three columns [text | lane | text]. The node sits on the lane's left
  // edge for even steps (text on the left) and on its right edge for odd steps
  // (text on the right), so the curves swing inside the lane and never cross text.
  // Phones: node on the left with a small alternating indent, text beside it.
  return (
    <li
      className={cn(
        'relative flex gap-5 pb-12 last:pb-0 md:grid md:grid-cols-[minmax(0,1fr)_minmax(160px,30%)_minmax(0,1fr)] md:gap-6 md:pb-14',
        isRight && 'ml-6 md:ml-0'
      )}
    >
      <div
        ref={nodeRef}
        className={cn(
          'relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border font-mono text-sm transition-colors duration-500 md:col-start-2 md:row-start-1',
          isRight ? 'md:justify-self-end' : 'md:justify-self-start',
          active
            ? 'border-accent bg-accent text-white shadow-[0_0_24px_rgb(var(--color-accent)/0.45)]'
            : 'border-white/15 bg-canvas text-white/50'
        )}
      >
        {number}
      </div>

      <div
        className={cn(
          'flex min-w-0 flex-col gap-2 pt-1 md:row-start-1',
          isRight ? 'md:col-start-3' : 'md:col-start-1 md:items-end md:text-right'
        )}
      >
        <Icon
          aria-hidden
          className={cn('h-5 w-5 transition-colors duration-500', active ? 'text-accent-text' : 'text-white/30')}
        />
        <h3 className="text-base font-semibold text-white lg:text-lg">{step.title}</h3>
        <p className="max-w-sm text-sm !leading-relaxed text-white/60">{step.content}</p>
      </div>
    </li>
  )
}

export const HomeProcess = () => {
  const { t } = useTranslation('home')
  const steps = t('process.steps', { returnObjects: true }) as Step[]
  const listRef = useRef<HTMLOListElement>(null)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 0.75', 'end 0.6']
  })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })
  const drawn = useTransform(smooth, value => (reduceMotion ? 1 : value))

  // Node centres relative to the list, re-measured whenever the layout changes.
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([])
  const [geometry, setGeometry] = useState({ d: '', width: 0, height: 0, thresholds: [] as number[] })
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const box = list.getBoundingClientRect()
      const points = nodeRefs.current
        .filter((node): node is HTMLDivElement => !!node)
        .map(node => {
          const rect = node.getBoundingClientRect()
          return { x: rect.left - box.left + rect.width / 2, y: rect.top - box.top + rect.height / 2 }
        })
      const lengths = segmentLengths(points)
      const total = lengths.reduce((sum, length) => sum + length, 0) || 1
      let walked = 0
      const thresholds = [0, ...lengths.map(length => (walked += length) / total)]
      setGeometry({ d: buildZigzagPath(points), width: box.width, height: box.height, thresholds })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [steps.length])

  const [reached, setReached] = useState(reduceMotion ? steps.length : 0)
  useMotionValueEvent(drawn, 'change', value => {
    // A node lights up once the line has travelled the path length up to it.
    const next = value <= 0.001 ? 0 : geometry.thresholds.filter(threshold => value >= threshold - 0.01).length
    if (next !== reached) setReached(next)
  })

  return (
    <section id="process" className="container relative py-20">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
        <span className="font-mono text-sm text-accent-text">{`../${t('process.subtitle')}`}</span>
        <h2 className="h3 text-white">{t('process.title')}</h2>
        <p className="!leading-relaxed text-white/60">{t('process.description')}</p>
      </div>

      <div className="relative mx-auto mt-14 max-w-5xl">
        <ZigzagLine d={geometry.d} width={geometry.width} height={geometry.height} progress={drawn} />
        <ol ref={listRef} className="relative flex flex-col">
          {steps.map((step, index) => (
            <StepNode
              key={step.title}
              step={step}
              index={index}
              active={index < reached}
              nodeRef={element => {
                nodeRefs.current[index] = element
              }}
            />
          ))}
        </ol>
      </div>
    </section>
  )
}
