/**
 * Parses admin-provided SVG and drops scripts, foreign content, event
 * handlers and external references. Returns the cleaned <svg> element (detached)
 * or null when the markup is not valid SVG.
 */
export const parseSafeSvg = (markup: string): SVGSVGElement | null => {
  if (!markup.trim()) return null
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
  return svg as unknown as SVGSVGElement
}

/** Cleaned SVG markup sized to its container, or null. */
export const sanitizeSvg = (markup: string): string | null => {
  const svg = parseSafeSvg(markup)
  if (!svg) return null
  svg.setAttribute('class', 'h-full w-full')
  svg.setAttribute('role', 'img')
  return svg.outerHTML
}
