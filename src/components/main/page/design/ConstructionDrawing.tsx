import { useEffect, useRef } from 'react'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { parseSafeSvg } from '@/lib/design/sanitizeSvg'

const SVG_NS = 'http://www.w3.org/2000/svg'
const GEOMETRY = 'path, circle, ellipse, rect, line, polyline, polygon'
const GRID_CELLS = 12

type Layers = { grid: SVGGeometryElement[]; guides: SVGGeometryElement[]; shapes: SVGGeometryElement[] }

/** 0..1 share of `value` inside the [from, to] window. */
const phase = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)))

/** Adds a square grid (from the viewBox) under the artwork. */
const addGrid = (svg: SVGSVGElement) => {
  const [x, y, width, height] = (svg.getAttribute('viewBox') ?? '0 0 100 100').split(/[\s,]+/).map(Number)
  const unit = Math.max(width, height) / GRID_CELLS
  const group = document.createElementNS(SVG_NS, 'g')
  group.setAttribute('data-grid', '')
  const addLine = (x1: number, y1: number, x2: number, y2: number) => {
    const line = document.createElementNS(SVG_NS, 'line')
    Object.entries({ x1, y1, x2, y2 }).forEach(([key, value]) => line.setAttribute(key, String(value)))
    group.appendChild(line)
  }
  for (let gx = x; gx <= x + width + 0.01; gx += unit) addLine(gx, y, gx, y + height)
  for (let gy = y; gy <= y + height + 0.01; gy += unit) addLine(x, gy, x + width, gy)
  svg.insertBefore(group, svg.firstChild)
}

/**
 * The logo builds itself with the scroll: the grid draws first, then the
 * construction lines (anything inside <g data-guide>), then the outlines of
 * the logo, and finally the fill. With reduced motion it shows finished.
 */
export const ConstructionDrawing = ({ svg, label }: { svg: string; label: string }) => {
  const frameRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const layers = useRef<Layers>({ grid: [], guides: [], shapes: [] })
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ['start 0.85', 'end 0.4'] })

  const paint = (progress: number) => {
    const { grid, guides, shapes } = layers.current
    const gridDrawn = phase(progress, 0, 0.3)
    const guidesDrawn = phase(progress, 0.2, 0.5)
    const outlined = phase(progress, 0.4, 0.75)
    const filled = phase(progress, 0.72, 0.95)
    grid.forEach(line => (line.style.strokeDashoffset = String(1 - gridDrawn)))
    guides.forEach(guide => {
      guide.style.strokeDashoffset = String(1 - guidesDrawn)
      guide.style.opacity = String(1 - filled * 0.45)
    })
    shapes.forEach(shape => {
      shape.style.strokeDashoffset = String(1 - outlined)
      shape.style.fillOpacity = shape.dataset.fillable ? String(filled) : '0'
      shape.style.strokeOpacity = shape.dataset.fillable ? String(1 - filled) : '1'
    })
  }

  useEffect(() => {
    const host = hostRef.current
    const root = parseSafeSvg(svg)
    if (!host || !root) return
    root.setAttribute('class', 'h-full w-full overflow-visible')
    root.setAttribute('role', 'img')
    root.setAttribute('aria-label', label)
    addGrid(root)

    const prepare = (element: SVGGeometryElement) => {
      element.setAttribute('pathLength', '1')
      element.style.strokeDasharray = '1'
      element.setAttribute('vector-effect', 'non-scaling-stroke')
    }

    const grid = [...root.querySelectorAll<SVGGeometryElement>('[data-grid] line')]
    grid.forEach(line => {
      prepare(line)
      line.style.stroke = 'currentColor'
      line.style.strokeOpacity = '0.14'
      line.style.strokeWidth = '1'
    })

    const guides = [...root.querySelectorAll<SVGGeometryElement>(`[data-guide] :is(${GEOMETRY}), :is(${GEOMETRY})[data-guide]`)]
    guides.forEach(guide => {
      prepare(guide)
      guide.style.fill = 'none'
      guide.style.stroke = guide.getAttribute('stroke') || 'rgb(var(--color-accent))'
      guide.style.strokeWidth = '1'
    })

    const skip = new Set<Element>([...grid, ...guides])
    const shapes = [...root.querySelectorAll<SVGGeometryElement>(GEOMETRY)].filter(shape => !skip.has(shape))

    host.replaceChildren(root)
    shapes.forEach(shape => {
      const style = getComputedStyle(shape)
      const fill = style.fill
      if (fill && fill !== 'none') shape.dataset.fillable = 'true'
      prepare(shape)
      if (!shape.getAttribute('stroke') || style.stroke === 'none') {
        shape.style.stroke = fill && fill !== 'none' ? fill : 'currentColor'
      }
      shape.style.strokeWidth = '1.5'
    })

    layers.current = { grid, guides, shapes }
    paint(reduceMotion ? 1 : scrollYProgress.get())
    // paint/scrollYProgress are stable for this purpose; rebuild only when the artwork changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svg, label, reduceMotion])

  useMotionValueEvent(scrollYProgress, 'change', value => {
    if (!reduceMotion) paint(value)
  })

  return (
    <div ref={frameRef} className="w-full">
      <div ref={hostRef} className="case-fg mx-auto aspect-[16/9] w-full max-w-3xl" />
    </div>
  )
}
