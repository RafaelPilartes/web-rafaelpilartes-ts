/**
 * Brand palette — single source of truth for every colour in the app.
 *
 * - `brandPalette` holds the raw brand colours (names follow the brand guide).
 * - `semanticColors` maps them to roles. Tailwind turns each role into a
 *   `--color-<role>` CSS variable (RGB channels) and a utility class
 *   (`bg-canvas`, `text-accent-text`, ...), so components never use raw hex.
 * - Code that cannot read CSS variables (canvas, particles) imports
 *   `semanticColors` directly.
 *
 * Usage rules (contrast-checked, WCAG AA):
 * - accent       (#C22A3A) fills only: buttons, blocks, bars, borders. White text on it = 5.7:1.
 *                It is NOT for small text on dark (3.4:1).
 * - accent-text  (#E0495A) wine-coloured text/icons on dark (4.9:1 on canvas, 4.6:1 on surface).
 *                Never put white text on it (4.0:1).
 * - accent-deep  (#6E1422) gradients, glows and button hover fills.
 * - success      (#4FBF8B) only "active / live / done" states.
 * - highlight    (#C9A24B) rare detail, at most one per section.
 * - cream        (#F4EFEA) text on dark only; light backgrounds use `paper` (never cream).
 */
export const brandPalette = {
  black: '#0A0B13',
  surface: '#14151F',
  white: '#FFFFFF',
  cream: '#F4EFEA',
  wine: '#C22A3A',
  lightWine: '#E0495A',
  darkWine: '#6E1422',
  green: '#4FBF8B',
  gold: '#C9A24B'
} as const

export const semanticColors = {
  canvas: brandPalette.black,
  surface: brandPalette.surface,
  paper: brandPalette.white,
  cream: brandPalette.cream,
  accent: brandPalette.wine,
  'accent-text': brandPalette.lightWine,
  'accent-deep': brandPalette.darkWine,
  success: brandPalette.green,
  highlight: brandPalette.gold
} as const

export type SemanticColor = keyof typeof semanticColors

/** "#C22A3A" -> "194 42 58" (space-separated channels for `rgb(var(--x) / a)`). */
export function hexToRgbChannels(hex: string): string {
  const value = hex.replace('#', '')
  return [0, 2, 4].map(i => parseInt(value.slice(i, i + 2), 16)).join(' ')
}

/** CSS colour string that reads the runtime variable, e.g. for inline styles. */
export function cssColor(role: SemanticColor, alpha = 1): string {
  return `rgb(var(--color-${role}) / ${alpha})`
}
