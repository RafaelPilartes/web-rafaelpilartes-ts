import * as React from 'react'

/* ----------------------------------------------------------------
 * ScrollReelTestimonials
 * Counter-rotating scroll reel + per-character text rise.
 * Adapted to the site's dark theme (no shadcn tokens).
 * ---------------------------------------------------------------- */

export interface ScrollReelTestimonial {
  quote: string
  author: string
  image: string
  alt?: string
}

export interface ScrollReelTestimonialsProps {
  testimonials: ScrollReelTestimonial[]
  charStaggerMs?: number
  className?: string
}

const CELL = 121.33
const GAP = 8
const STEP = 3 * (CELL + GAP)

const EXIT_MS = 240
const SLIDE_MS = 800

const EASE_INOUT = 'cubic-bezier(0.65,0,0.35,1)'

const QUOTE_CLASSES =
  'm-0 text-lg font-medium leading-[1.3] tracking-[-0.02em] text-white sm:text-[22px]'
const AUTHOR_CLASSES = 'm-0 text-sm font-medium leading-[1.3] text-white/50'

const FEATURED_SHADOW =
  '0 19.148px 13.404px -3.375px rgba(0,0,0,0.4), 0 60px 42px -4.5px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)'

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

/* Blurred placeholder cell */
function Cell() {
  return (
    <div
      aria-hidden="true"
      className="shrink-0 rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] blur-[1px]"
      style={{ width: CELL, height: CELL }}
    />
  )
}

/* Featured portrait tile with brand sheen overlay */
function Featured({ src, alt }: { src: string; alt?: string }) {
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10"
      style={{ width: CELL, height: CELL, boxShadow: FEATURED_SHADOW }}
    >
      <img
        src={src}
        alt={alt ?? ''}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-[center_30%]"
      />
      {/* diagonal brand sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] blur-[6px] mix-blend-overlay"
        style={{
          background:
            'linear-gradient(220.99deg, rgb(var(--color-accent) / 0) 32%, rgb(var(--color-accent) / 0.9) 41%, rgb(var(--color-accent-text) / 0.8) 47%, rgb(var(--color-accent) / 0.4) 54%, rgb(var(--color-accent) / 0) 65%)'
        }}
      />
    </div>
  )
}

/* Per-character split with staggered rise */
function Chars({
  text,
  startIndex,
  staggerMs
}: {
  text: string
  startIndex: number
  staggerMs: number
}) {
  let idx = startIndex
  const words = text.split(' ')
  return (
    <>
      {words.map((word, wi) => {
        const wordSpan = (
          <span className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch, ci) => {
              const delay = idx * staggerMs
              idx++
              return (
                <span
                  key={ci}
                  className="scroll-reel-char"
                  style={{ animationDelay: `${delay}ms` }}
                >
                  {ch}
                </span>
              )
            })}
          </span>
        )
        if (wi < words.length - 1) idx++
        return (
          <React.Fragment key={wi}>
            {wordSpan}
            {wi < words.length - 1 ? ' ' : null}
          </React.Fragment>
        )
      })}
    </>
  )
}

export function ScrollReelTestimonials({
  testimonials,
  charStaggerMs = 6,
  className
}: ScrollReelTestimonialsProps) {
  const [index, setIndex] = React.useState(0)
  const [displayIndex, setDisplayIndex] = React.useState(0)
  const [exiting, setExiting] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const animating = React.useRef(false)
  const timeouts = React.useRef<ReturnType<typeof setTimeout>[]>([])

  const count = testimonials.length

  React.useEffect(() => {
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => setMounted(true))
    )
    const pending = timeouts.current
    return () => {
      cancelAnimationFrame(raf)
      pending.forEach(clearTimeout)
    }
  }, [])

  const paginate = React.useCallback(
    (dir: 1 | -1) => {
      if (animating.current) return
      const next = index + dir
      if (next < 0 || next >= count) return
      animating.current = true

      setIndex(next)
      setExiting(true)

      timeouts.current.push(
        setTimeout(() => {
          setDisplayIndex(next)
          setExiting(false)
        }, EXIT_MS)
      )
      timeouts.current.push(
        setTimeout(() => {
          animating.current = false
        }, SLIDE_MS)
      )
    },
    [index, count]
  )

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      paginate(1)
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      paginate(-1)
    }
  }

  const middleItems = React.useMemo(() => {
    const items: Array<{ type: 'cell' } | { type: 'featured'; i: number }> = []
    for (let i = 0; i < 3; i++) items.push({ type: 'cell' })
    testimonials.forEach((_, i) => {
      items.push({ type: 'featured', i })
      if (i < count - 1) {
        items.push({ type: 'cell' }, { type: 'cell' })
      }
    })
    for (let i = 0; i < 3; i++) items.push({ type: 'cell' })
    return items
  }, [testimonials, count])

  const sideCellCount = 4 + 2 * count
  const centerIdx = (count - 1) / 2
  const middleY = (centerIdx - index) * STEP
  const sideY = -middleY

  const colStyle = (y: number): React.CSSProperties => ({
    transform: `translateY(${y}px)`,
    transition: mounted ? `transform ${SLIDE_MS}ms ${EASE_INOUT}` : 'none'
  })

  const current = testimonials[displayIndex]

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Testimonials"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className={cn(
        'relative flex w-full max-w-[1060px] flex-col items-stretch gap-2.5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] outline-none focus-visible:ring-2 focus-visible:ring-accent md:min-h-[320px] md:flex-row',
        className
      )}
    >
      {/* Reel section */}
      <div
        aria-hidden="true"
        className="relative h-56 w-full shrink-0 self-stretch overflow-hidden md:h-auto md:w-[380px]"
        style={{
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
          maskImage:
            'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
          WebkitMaskComposite: 'source-in',
          maskComposite: 'intersect'
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center gap-2">
          {/* Left column */}
          <div
            className="flex shrink-0 flex-col gap-2 will-change-transform motion-reduce:[transition:none!important]"
            style={colStyle(sideY)}
          >
            {Array.from({ length: sideCellCount }).map((_, i) => (
              <Cell key={i} />
            ))}
          </div>

          {/* Middle column */}
          <div
            className="flex shrink-0 flex-col gap-2 will-change-transform motion-reduce:[transition:none!important]"
            style={colStyle(middleY)}
          >
            {middleItems.map((item, i) =>
              item.type === 'featured' ? (
                <Featured
                  key={i}
                  src={testimonials[item.i].image}
                  alt={testimonials[item.i].alt}
                />
              ) : (
                <Cell key={i} />
              )
            )}
          </div>

          {/* Right column */}
          <div
            className="flex shrink-0 flex-col gap-2 will-change-transform motion-reduce:[transition:none!important]"
            style={colStyle(sideY)}
          >
            {Array.from({ length: sideCellCount }).map((_, i) => (
              <Cell key={i} />
            ))}
          </div>
        </div>
      </div>

      {/* Content section */}
      <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch px-5 py-7 md:py-10">
        <div className="flex flex-col gap-[9px]">
          <svg
            className="block h-12 w-12 text-accent-text/40"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M4.58 17.32C3.55 16.23 3 15 3 13.01c0-3.5 2.46-6.64 6.03-8.19l.9 1.38c-3.34 1.8-4 4.15-4.25 5.62.54-.28 1.24-.38 1.93-.31 1.8.17 3.23 1.65 3.23 3.49a3.5 3.5 0 0 1-3.5 3.5c-1.07 0-2.1-.49-2.75-1.18zm10 0C13.55 16.23 13 15 13 13.01c0-3.5 2.46-6.64 6.03-8.19l.9 1.38c-3.34 1.8-4 4.15-4.25 5.62.54-.28 1.24-.38 1.93-.31 1.8.17 3.23 1.65 3.23 3.49a3.5 3.5 0 0 1-3.5 3.5c-1.07 0-2.1-.49-2.75-1.18z" />
          </svg>

          {/* Text stage */}
          <div
            className="relative w-full max-w-[390px] overflow-hidden"
            aria-live="polite"
          >
            <div
              aria-hidden="true"
              className="invisible flex min-h-[140px] flex-col gap-[19px]"
            >
              <p className={QUOTE_CLASSES}>{current.quote}</p>
              <p className={AUTHOR_CLASSES}>{current.author}</p>
            </div>
            <div
              key={displayIndex}
              className={cn(
                'absolute inset-x-0 top-0 flex flex-col gap-[19px] will-change-[transform,opacity]',
                exiting && 'scroll-reel-exit'
              )}
            >
              <p className={QUOTE_CLASSES}>
                <Chars
                  text={current.quote}
                  startIndex={0}
                  staggerMs={charStaggerMs}
                />
              </p>
              <p className={AUTHOR_CLASSES}>
                <Chars
                  text={current.author}
                  startIndex={current.quote.length + 6}
                  staggerMs={charStaggerMs}
                />
              </p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-6 flex items-center gap-1.5 md:mt-0">
          <button
            type="button"
            onClick={() => paginate(-1)}
            disabled={index === 0}
            aria-label="Previous testimonial"
            className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border border-white/15 bg-transparent p-0 text-white transition-transform duration-200 hover:enabled:scale-[1.08] active:enabled:scale-[0.94] disabled:cursor-default disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <svg
              className="h-3 w-3 opacity-70"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7.5 2.5 3.5 6l4 3.5" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => paginate(1)}
            disabled={index === count - 1}
            aria-label="Next testimonial"
            className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border border-white/15 bg-transparent p-0 text-white transition-transform duration-200 hover:enabled:scale-[1.08] active:enabled:scale-[0.94] disabled:cursor-default disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <svg
              className="h-3 w-3 opacity-70"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m4.5 2.5 4 3.5-4 3.5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ScrollReelTestimonials
