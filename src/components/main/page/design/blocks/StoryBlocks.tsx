import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { HiArrowNarrowLeft, HiArrowNarrowRight } from 'react-icons/hi'
import { LogoConstruction } from '../LogoConstruction'
import { SafeSvg } from '../SafeSvg'
import { BeforeAfterSlider } from '../BeforeAfterSlider'
import { ConstructionDrawing } from '../ConstructionDrawing'
import { blockString, blockText } from '@/lib/design/blocks'
import { pickLocalized } from '@/lib/design/localize'
import { cn } from '@/lib/tailwind-merge'
import { usePublishedDesignWorks } from '@/viewModels/design-work.viewmodel'
import { BlockHeading, BlockProps, Caption, Prose } from './shared'

/**
 * Opening band. Top-aligned: "all works" button, category, title, lead and
 * client/year on the left; on the right a composed panel in the brand colour
 * with its graphic element and the logo (SVG logos draw themselves on open,
 * like the Rafael case; a PNG logo is shown centred). The panel is capped to
 * the viewport so the whole hero sits above the fold on desktop.
 */
export const CoverBlock = ({ block, work, isPt }: BlockProps) => {
  const { t } = useTranslation('design')
  const data = block.data
  const title = blockText(data, 'title', isPt) || pickLocalized(isPt, work.title, work.title_pt)
  const eyebrow = blockText(data, 'eyebrow', isPt) || t(`kinds.${work.kind}`)
  const lead = blockText(data, 'lead', isPt) || pickLocalized(isPt, work.summary, work.summary_pt)
  const logo = blockString(data, 'logo_svg')
  const logoImage = blockString(data, 'logo_image')
  const image = blockString(data, 'image')
  const background = blockString(data, 'background')
  const graphic = blockString(data, 'graphic_svg')
  const application = blockString(data, 'application')

  return (
    <div className="flex flex-col gap-8">
      <Link
        to="/design"
        className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono text-xs text-white/70 transition-colors hover:border-accent/60 hover:text-white"
      >
        <HiArrowNarrowLeft aria-hidden /> {t('back')}
      </Link>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
        <div className="flex flex-col gap-4">
          <span className="case-accent font-mono text-sm">{eyebrow}</span>
          <h1 className="case-fg text-balance text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-[1.05] tracking-tight">{title}</h1>
          {lead && <p className="case-muted max-w-xl !leading-relaxed lg:text-lg">{lead}</p>}
          <dl className="mt-2 flex flex-wrap gap-x-10 gap-y-3 font-mono text-sm">
            {work.client_name && (
              <div className="flex flex-col gap-1"><dt className="case-faint">{t('client')}</dt><dd className="case-fg">{work.client_name}</dd></div>
            )}
            {work.year && (
              <div className="flex flex-col gap-1"><dt className="case-faint">{t('year')}</dt><dd className="case-fg">{work.year}</dd></div>
            )}
          </dl>
        </div>
        {(logo || logoImage || image) && (
          <div className="relative">
          <div
            className="relative flex aspect-[4/3] max-h-[calc(100svh-16rem)] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10"
            style={{ background: background || 'rgb(var(--color-surface))' }}
          >
            {graphic && <SafeSvg markup={graphic} className="pointer-events-none absolute inset-0 [&>svg]:h-full [&>svg]:w-full" />}
            {logo ? (
              <div className={cn('relative h-[62%] w-[62%]', application && 'h-[54%] w-[54%] translate-x-[10%] -translate-y-[6%]')}>
                <LogoConstruction svg={logo} label={title} />
              </div>
            ) : logoImage ? (
              <img src={logoImage} alt={title} className={cn('relative max-h-[58%] max-w-[62%] object-contain', application && 'max-h-[50%] max-w-[54%] translate-x-[10%] -translate-y-[6%]')} />
            ) : (
              <img src={image} alt={blockText(data, 'image_alt', isPt)} className="h-full w-full object-cover" />
            )}
          </div>
          {/* One application of the brand, overlapping the panel corner. */}
          {application && (
            <img
              src={application}
              alt={blockText(data, 'application_alt', isPt)}
              className="absolute -bottom-6 -left-6 hidden w-[38%] rounded-xl border border-white/15 shadow-[0_24px_48px_-12px_rgb(0_0_0/0.6)] sm:block"
            />
          )}
          </div>
        )}
      </div>
    </div>
  )
}

/** What was asked and what made it hard, side by side. */
export const BriefBlock = ({ block, isPt, label }: BlockProps) => {
  const { t } = useTranslation('design')
  const brief = blockText(block.data, 'brief', isPt)
  const challenge = blockText(block.data, 'challenge', isPt)
  const deliverables = blockText(block.data, 'deliverables', isPt).split('\n').map(line => line.trim()).filter(Boolean)

  return (
    <>
      <BlockHeading label={label} />
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        {brief && (
          <div className="flex flex-col gap-4">
            <h3 className="case-fg text-xl font-semibold">{t('brief.asked')}</h3>
            <Prose text={brief} />
          </div>
        )}
        {challenge && (
          <div className="flex flex-col gap-4">
            <h3 className="case-fg text-xl font-semibold">{t('brief.challenge')}</h3>
            <Prose text={challenge} />
          </div>
        )}
      </div>
      {deliverables.length > 0 && (
        <div className="case-line mt-14 border-t pt-8">
          <h3 className="case-faint mb-4 font-mono text-sm">{t('brief.deliverables')}</h3>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {deliverables.map(item => (
              <li key={item} className="case-fg flex items-center gap-3">
                <span aria-hidden className="h-3 w-1.5 -skew-x-[20deg] bg-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

export const BeforeAfterBlock = ({ block, isPt, label }: BlockProps) => {
  const { t } = useTranslation('design')
  const before = blockString(block.data, 'before')
  const after = blockString(block.data, 'after')
  if (!before || !after) return null
  const caption = blockText(block.data, 'caption', isPt)

  return (
    <>
      <BlockHeading label={label} />
      <figure className="max-w-[880px]">
        <BeforeAfterSlider
          before={before}
          after={after}
          beforeLabel={blockText(block.data, 'before_label', isPt) || t('beforeAfter.before')}
          afterLabel={blockText(block.data, 'after_label', isPt) || t('beforeAfter.after')}
          background={blockString(block.data, 'background')}
        />
        <Caption>{caption || t('beforeAfter.hint')}</Caption>
      </figure>
    </>
  )
}

export const ConstructionBlock = ({ block, work, isPt, label }: BlockProps) => {
  const svg = blockString(block.data, 'svg')
  if (!svg) return null
  return (
    <>
      <BlockHeading label={label} />
      <div className="flex flex-col gap-12">
        <ConstructionDrawing svg={svg} label={pickLocalized(isPt, work.title, work.title_pt)} />
        <Prose text={blockText(block.data, 'notes', isPt)} className="lg:columns-2 lg:max-w-none lg:block lg:[&>p]:mb-4 lg:gap-12" />
      </div>
    </>
  )
}

/** Result or quote, then the way to the next case (or to a conversation). */
export const ClosingBlock = ({ block, work, isPt, label }: BlockProps) => {
  const { t } = useTranslation('design')
  const { data: works = [] } = usePublishedDesignWorks()
  const result = blockText(block.data, 'result', isPt)
  const quote = blockText(block.data, 'quote', isPt)
  const author = blockString(block.data, 'quote_author')
  const nextSlug = blockString(block.data, 'next_slug')

  const others = works.filter(item => item.slug !== work.slug)
  const currentIndex = works.findIndex(item => item.slug === work.slug)
  const next = (nextSlug && others.find(item => item.slug === nextSlug)) || works[currentIndex + 1] || others[0]

  return (
    <>
      <BlockHeading label={label} />
      {result && <p className="case-fg max-w-4xl text-[clamp(1.5rem,3vw,2.5rem)] font-semibold leading-snug tracking-tight">{result}</p>}
      {quote && (
        <blockquote className="mt-12 max-w-3xl border-l-4 border-accent pl-6">
          <p className="case-fg text-xl !leading-relaxed">{`“${quote}”`}</p>
          {author && <footer className="case-faint mt-3 font-mono text-sm">{author}</footer>}
        </blockquote>
      )}
      <div className="case-line mt-16 flex flex-wrap items-center justify-between gap-6 border-t pt-8">
        {next ? (
          <Link to={`/design/${next.slug}`} className="group flex flex-col gap-1">
            <span className="case-faint font-mono text-sm">{t('closing.next')}</span>
            <span className="case-fg inline-flex items-center gap-3 text-2xl font-semibold group-hover:text-accent-text">
              {pickLocalized(isPt, next.title, next.title_pt)}
              <HiArrowNarrowRight aria-hidden className="transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ) : (
          <Link to="/contacts" className="group flex flex-col gap-1">
            <span className="case-faint font-mono text-sm">{t('closing.ctaEyebrow')}</span>
            <span className="case-fg inline-flex items-center gap-3 text-2xl font-semibold group-hover:text-accent-text">
              {t('closing.cta')}
              <HiArrowNarrowRight aria-hidden className="transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )}
        <Link to="/design" className="case-faint font-mono text-sm hover:text-accent-text">{t('back')}</Link>
      </div>
    </>
  )
}
