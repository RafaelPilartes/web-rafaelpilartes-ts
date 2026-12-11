import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/tailwind-merge'
import { useTechnologyViewModel } from '@/viewModels/technology.viewmodel'
import { Skeleton } from '../../ui/Skeleton'
import { PixelCanvas } from '@/components/ui/pixel-canvas'
import { CMSIcon } from '../../CMSIcon'
import { semanticColors } from '@/styles/tokens/palette'

// Canvas cannot read CSS variables, so the palette hex values are used directly.
const PIXEL_COLORS = [
  semanticColors.accent,
  semanticColors['accent-text'],
  semanticColors.cream
]

// 14 perimeter cells around a centered text block (cols 2-4 / rows 2-3).
// Order fills the full top and bottom rows first, then the side cells.
const POSITIONS = [
  [1, 1],
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
  [4, 1],
  [4, 2],
  [4, 3],
  [4, 4],
  [4, 5],
  [2, 1],
  [2, 5],
  [3, 1],
  [3, 5]
] as const

export const HomeKnownTechs = () => {
  const { t } = useTranslation('home')
  const { getAllTechnologies } = useTechnologyViewModel()
  const { data: response, isLoading, isError } = getAllTechnologies(14)

  const techs = response?.data || []

  if (isError) return null

  return (
    <section id="skills" className="container py-16">
      {/*
        Mobile/tablet: title on top, techs flow in a fluid 2-3 column grid.
        Desktop (lg+): techs frame the title on the perimeter of a 5x4 grid.
        Grid positions come in as CSS variables so they only apply at lg.
      */}
      <div className="mx-auto grid w-full max-w-[1160px] grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-5 lg:[grid-template-rows:repeat(4,minmax(130px,1fr))]">
        {POSITIONS.map(([row, col], i) => {
          const style = { '--row': row, '--col': col } as CSSProperties
          const placement =
            'lg:[grid-row:var(--row)] lg:[grid-column:var(--col)]'

          if (isLoading) {
            return (
              <div
                key={`${row}-${col}`}
                className={cn(
                  'grid min-h-[96px] place-items-center gap-2 bg-canvas p-3 sm:p-4',
                  placement
                )}
                style={style}
              >
                <Skeleton className="h-8 w-8 rounded-lg" />
                <Skeleton className="h-3 w-16 rounded-md" />
              </div>
            )
          }

          const tech = techs[i]
          if (!tech) {
            return (
              <div
                key={`${row}-${col}`}
                className={cn('hidden bg-canvas lg:block', placement)}
                style={style}
              />
            )
          }

          return (
            <div
              key={tech.id || tech.name}
              className={cn(
                'group relative isolate grid min-h-[96px] min-w-0 cursor-pointer place-items-center overflow-hidden bg-canvas p-3 transition-shadow duration-300 hover:shadow-[inset_0_0_0_1px_rgb(var(--color-accent)/0.4)] sm:min-h-[120px] sm:p-4',
                placement
              )}
              style={style}
            >
              <PixelCanvas colors={PIXEL_COLORS} gap={5} speed={30} />
              <div className="relative z-[1] flex min-w-0 max-w-full flex-col items-center gap-1.5 text-center">
                {tech.icon_svg && (
                  <span className="text-white/70 transition-colors duration-300 group-hover:text-accent-text">
                    <CMSIcon icon={tech.icon_svg} />
                  </span>
                )}
                <p className="max-w-full break-words text-[clamp(0.75rem,2.6vw,0.875rem)] font-medium leading-snug text-white">
                  {tech.name}
                </p>
              </div>
            </div>
          )
        })}

        {/* Title block: full-width header on small screens, centre of the frame on desktop */}
        <div className="order-first col-span-full flex flex-col items-center justify-center gap-3 bg-canvas px-4 py-8 text-center sm:px-6 lg:order-none lg:col-span-3 lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:py-0">
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-accent-text sm:text-sm">
            {t('knownTechs.subtitle')}
          </span>
          <h2 className="h2 max-w-full break-words !text-[clamp(1.75rem,8vw,3.375rem)] text-white">{t('knownTechs.title')}</h2>
        </div>
      </div>
    </section>
  )
}
