import { cn } from '@/lib/utils'

/**
 * Brand logo (SVG only — files live in /public/brand/logo).
 *
 * Brand rules enforced here:
 * - the slanted block is always wine (baked into every SVG);
 * - light artwork on dark backgrounds, dark artwork on light (`surface` prop);
 * - the short wordmark and the full logo never render below 24 px tall;
 * - the name is a single line — there is no stacked variant.
 */
type LogoVariant = 'full' | 'wordmark' | 'mark' | 'app-icon'
type LogoSurface = 'dark' | 'light'

const MIN_WORDMARK_HEIGHT = 24

// Intrinsic aspect ratios (width / height) of the source SVGs.
const ASPECT: Record<LogoVariant, number> = {
  full: 329.6 / 108,
  wordmark: 329.6 / 74,
  mark: 1,
  'app-icon': 1
}

function logoSrc(variant: LogoVariant, surface: LogoSurface): string {
  switch (variant) {
    case 'full':
      return `/brand/logo/rafael-pilartes-logo-on-${surface}.svg`
    case 'wordmark':
      return `/brand/logo/rafael-wordmark-on-${surface}.svg`
    case 'mark':
      return `/brand/logo/rafael-mark-on-${surface}-transparent.svg`
    case 'app-icon':
      return '/brand/logo/rafael-icon-red.svg'
  }
}

interface BrandLogoProps {
  variant?: LogoVariant
  /** Background the logo sits on. */
  surface?: LogoSurface
  /** Rendered height in px. Wordmark/full are clamped to the 24 px minimum. */
  height: number
  className?: string
  /** Decorative logos (next to visible brand text) should pass an empty alt. */
  alt?: string
}

export function BrandLogo({
  variant = 'full',
  surface = 'dark',
  height,
  className,
  alt = 'Rafael Pilartes'
}: BrandLogoProps) {
  const isWordmark = variant === 'full' || variant === 'wordmark'
  const safeHeight = isWordmark ? Math.max(height, MIN_WORDMARK_HEIGHT) : height
  const width = Math.round(safeHeight * ASPECT[variant])

  return (
    <img
      src={logoSrc(variant, surface)}
      width={width}
      height={safeHeight}
      alt={alt}
      decoding="async"
      draggable={false}
      className={cn('block shrink-0 select-none', className)}
      style={{ height: safeHeight, width }}
    />
  )
}
