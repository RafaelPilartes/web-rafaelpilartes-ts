import { useMemo } from 'react'
import { sanitizeSvg } from '@/lib/design/sanitizeSvg'
import { cn } from '@/lib/tailwind-merge'

/** Renders admin-provided SVG after removing scripts, handlers and external links. */
export const SafeSvg = ({ markup, label, className }: { markup: string; label?: string; className?: string }) => {
  const clean = useMemo(() => sanitizeSvg(markup), [markup])
  if (!clean) return null
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('[&>svg]:h-full [&>svg]:w-full', className)}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  )
}
