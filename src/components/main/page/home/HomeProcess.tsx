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

/**
 * A wine line drawn with stroke-dashoffset. The path uses pathLength="1",
 * so the dash offset maps straight to scroll progress (1 = hidden, 0 = drawn).
 * Horizontal from lg up, vertical on phones and tablets. The SVG is exactly 2px thick and
 * the viewBox is 2 units thick, so the stretched stroke stays 2px wide.
 */
const ScrollLine = ({
  progress,
  orientation
}: {
  progress: MotionValue<number>
  orientation: 'horizontal' | 'vertical'
}) => {
  const dashOffset = useTransform(progress, value => 1 - value)
  const isHorizontal = orientation === 'horizontal'

  return (
    <svg
      aria-hidden
      className="h-full w-full overflow-visible"
      viewBox={isHorizontal ? '0 0 100 2' : '0 0 2 100'}
      preserveAspectRatio="none"
    >
      <path
        d={isHorizontal ? 'M0 1 H100' : 'M1 0 V100'}
        className="stroke-white/10"
        strokeWidth={2}
        fill="none"
      />
      <motion.path
        d={isHorizontal ? 'M0 1 H100' : 'M1 0 V100'}
        pathLength={1}
        strokeDasharray="1 1"
        style={{ strokeDashoffset: dashOffset }}
        className="stroke-accent"
        strokeWidth={2}
        fill="none"
      />
    </svg>
  )
}

const StepNode = ({
  step,
  index,
  active
}: {
  step: Step
  index: number
  active: boolean
}) => {
  const Icon = STEP_ICONS[index] ?? MessagesSquare
  const number = String(index + 1).padStart(2, '0')

  return (
    <li className="relative flex gap-5 lg:flex-col lg:items-center lg:gap-0 lg:text-center">
      {/* Node: sits on the line */}
      <div
        className={cn(
          'relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border font-mono text-sm transition-colors duration-500',
          active
            ? 'border-accent bg-accent text-white shadow-[0_0_24px_rgb(var(--color-accent)/0.45)]'
            : 'border-white/15 bg-canvas text-white/50'
        )}
      >
        {number}
      </div>

      <div className="flex min-w-0 flex-col gap-2 pb-10 lg:mt-6 lg:items-center lg:px-2 lg:pb-0">
        <Icon
          aria-hidden
          className={cn(
            'h-5 w-5 transition-colors duration-500',
            active ? 'text-accent-text' : 'text-white/30'
          )}
        />
        <h3 className="text-base font-semibold text-white lg:text-lg">{step.title}</h3>
        <p className="max-w-xs text-sm !leading-relaxed text-white/60">{step.content}</p>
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
    offset: ['start 0.8', 'end 0.55']
  })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })
  const drawn = useTransform(smooth, value => (reduceMotion ? 1 : value))

  // On phones the vertical line must stop at the last node's centre, so it
  // ends `lastStepHeight - nodeRadius` above the bottom of the list.
  const [lineBottom, setLineBottom] = useState(64)
  useEffect(() => {
    const list = listRef.current
    const last = list?.lastElementChild as HTMLElement | null
    if (!list || !last) return
    const update = () => setLineBottom(last.offsetHeight - 24)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(last)
    return () => observer.disconnect()
  }, [steps.length])

  const [reached, setReached] = useState(reduceMotion ? steps.length : 0)
  useMotionValueEvent(drawn, 'change', value => {
    const count = steps.length
    // A node lights up once the line reaches it (nodes sit at 0, 1/(n-1), ...).
    const next = Math.min(count, Math.floor(value * (count - 1) + 0.02) + 1)
    if (next !== reached) setReached(value <= 0.001 ? 0 : next)
  })

  return (
    <section id="process" className="container relative py-20">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
        <span className="font-mono text-sm text-accent-text">{`../${t('process.subtitle')}`}</span>
        <h2 className="h3 text-white">{t('process.title')}</h2>
        <p className="!leading-relaxed text-white/60">{t('process.description')}</p>
      </div>

      <div className="relative mx-auto mt-14 max-w-6xl">
        {/* Horizontal line between the first and last node centres (lg+) */}
        <div className="pointer-events-none absolute left-[10%] right-[10%] top-6 hidden h-0.5 -translate-y-1/2 lg:block">
          <ScrollLine progress={drawn} orientation="horizontal" />
        </div>
        {/* Vertical line on phones, through the node centres */}
        <div
          className="pointer-events-none absolute left-6 top-6 w-0.5 -translate-x-1/2 lg:hidden"
          style={{ bottom: lineBottom }}
        >
          <ScrollLine progress={drawn} orientation="vertical" />
        </div>

        <ol ref={listRef} className="relative grid grid-cols-1 lg:grid-cols-5 lg:gap-4">
          {steps.map((step, index) => (
            <StepNode key={step.title} step={step} index={index} active={index < reached} />
          ))}
        </ol>
      </div>
    </section>
  )
}
