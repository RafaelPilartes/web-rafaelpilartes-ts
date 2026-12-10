/**
 * Decorative corner accent: the brand's slanted "cut block" motif with a wine glow.
 * Inline SVG so every colour comes from the palette tokens (--color-*).
 */
const TopLeftImg = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-10 w-[200px] opacity-70 xl:w-[400px]"
    >
      <svg viewBox="0 0 400 400" className="h-auto w-full" fill="none">
        <defs>
          <radialGradient id="top-left-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(40 30) scale(300)">
            <stop offset="0" stopColor="rgb(var(--color-accent))" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="rgb(var(--color-accent-deep))" stopOpacity="0.25" />
            <stop offset="1" stopColor="rgb(var(--color-canvas))" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="400" fill="url(#top-left-glow)" />
        {/* Slanted cut blocks (brand motif), fading away from the corner */}
        <polygon points="18,22 70,22 52,64 0,64" fill="rgb(var(--color-accent))" />
        <polygon points="96,18 120,18 112,38 88,38" fill="rgb(var(--color-accent-text))" opacity="0.8" />
        <polygon points="40,96 58,96 52,110 34,110" fill="rgb(var(--color-accent))" opacity="0.7" />
        <polygon points="96,140 106,140 103,148 93,148" fill="rgb(var(--color-accent-text))" opacity="0.45" />
        <polygon points="22,180 30,180 27,187 19,187" fill="rgb(var(--color-cream))" opacity="0.2" />
      </svg>
    </div>
  )
}

export default TopLeftImg
