import { useEffect, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

const SHAPES = 'path, circle, ellipse, rect, line, polyline, polygon'

/** Drops scripts, event handlers and external references from admin-provided SVG. */
const sanitizeSvg = (markup: string) => {
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml')
  const svg = doc.querySelector('svg')
  if (!svg || doc.querySelector('parsererror')) return null
  svg.querySelectorAll('script, foreignObject, iframe').forEach(node => node.remove())
  svg.querySelectorAll('*').forEach(node => {
    for (const attr of [...node.attributes]) {
      const value = attr.value.trim().toLowerCase()
      if (attr.name.startsWith('on') || ((attr.name === 'href' || attr.name === 'xlink:href') && !value.startsWith('#'))) {
        node.removeAttribute(attr.name)
      }
    }
  })
  svg.removeAttribute('width')
  svg.removeAttribute('height')
  svg.setAttribute('class', 'h-full w-full')
  svg.setAttribute('role', 'img')
  return svg.outerHTML
}

/**
 * Shows the logo being drawn: every shape first traces its outline
 * (stroke-dashoffset from its length to 0), then the fill fades in.
 * With reduced motion the finished logo is shown straight away.
 */
export const LogoConstruction = ({ svg, label }: { svg: string; label: string }) => {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20% 0px' })
  const reduceMotion = useReducedMotion()
  const clean = sanitizeSvg(svg)

  useEffect(() => {
    const host = ref.current
    if (!host || !clean) return
    host.innerHTML = clean
    host.querySelector('svg')?.setAttribute('aria-label', label)
    if (reduceMotion) return

    const shapes = [...host.querySelectorAll<SVGGeometryElement>(SHAPES)]
    shapes.forEach(shape => {
      const length = typeof shape.getTotalLength === 'function' ? shape.getTotalLength() : 0
      const style = getComputedStyle(shape)
      shape.dataset.fillOpacity = style.fillOpacity
      if (style.stroke === 'none' || !shape.getAttribute('stroke')) {
        shape.style.stroke = style.fill !== 'none' ? style.fill : 'currentColor'
        shape.style.strokeWidth = shape.style.strokeWidth || '1.5'
      }
      shape.style.strokeDasharray = `${length}`
      shape.style.strokeDashoffset = `${length}`
      shape.style.fillOpacity = '0'
    })
  }, [clean, label, reduceMotion])

  useEffect(() => {
    const host = ref.current
    if (!host || !inView || reduceMotion) return
    const shapes = [...host.querySelectorAll<SVGGeometryElement>(SHAPES)]
    shapes.forEach((shape, index) => {
      const delay = index * 0.12
      shape.style.transition = `stroke-dashoffset 1.6s cubic-bezier(.65,0,.35,1) ${delay}s, fill-opacity .8s ease ${delay + 1.2}s`
      shape.style.strokeDashoffset = '0'
      shape.style.fillOpacity = shape.dataset.fillOpacity ?? '1'
    })
  }, [inView, reduceMotion])

  if (!clean) return null
  return <div ref={ref} className="mx-auto aspect-square w-full max-w-sm text-cream" />
}
