import { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { HiArrowNarrowLeft } from 'react-icons/hi'
import { usePublishedDesignWork } from '@/viewModels/design-work.viewmodel'
import { useDesignWorkBlocks } from '@/viewModels/design-work-block.viewmodel'
import { DesignCase } from '@/components/main/page/design/DesignCase'
import { LogoConstruction } from '@/components/main/page/design/LogoConstruction'
import { PageHead } from '@/components/common/PageHead'
import { pickLocalized } from '@/lib/design/localize'

const Section = ({ label, children }: { label: string; children: ReactNode }) => (
  <section className="grid gap-6 border-t border-white/10 py-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
    <h2 className="font-mono text-sm text-accent-text">{`../${label}`}</h2>
    <div className="min-w-0">{children}</div>
  </section>
)

const Prose = ({ text }: { text: string }) => (
  <div className="flex max-w-3xl flex-col gap-4">
    {text.split(/\n{2,}/).map((paragraph, index) => (
      <p key={index} className="!leading-relaxed text-white/70">{paragraph}</p>
    ))}
  </div>
)

/**
 * Design case study.
 * - Works with blocks (design_work_blocks) render as modular bands (DesignCase).
 * - Works without blocks keep the original layout from the work's own fields:
 *   brief, inspiration, logo construction, palette, typography, applications,
 *   each shown only when it has content.
 */
export default function DesignWorkDetails() {
  const { slug } = useParams()
  const { t, i18n } = useTranslation('design')
  const isPt = i18n.language?.startsWith('pt')
  const { data: work, isLoading } = usePublishedDesignWork(slug)
  const { data: blocks = [], isLoading: blocksLoading } = useDesignWorkBlocks(work?.id)

  if (isLoading || (work && blocksLoading)) {
    return <main className="container min-h-screen pt-32" aria-busy="true" />
  }

  if (!work) {
    return (
      <main className="container min-h-[70vh] pt-32">
        <p className="text-white/70">{t('notFound')}</p>
        <Link to="/design" className="mt-6 inline-flex items-center gap-2 font-mono text-sm text-accent-text">
          <HiArrowNarrowLeft /> {t('back')}
        </Link>
      </main>
    )
  }

  const title = pickLocalized(isPt, work.title, work.title_pt)
  const summary = pickLocalized(isPt, work.summary, work.summary_pt)
  const brief = pickLocalized(isPt, work.brief, work.brief_pt)
  const inspiration = pickLocalized(isPt, work.inspiration, work.inspiration_pt)
  const construction = pickLocalized(isPt, work.construction_notes, work.construction_notes_pt)

  if (blocks.length > 0) {
    return (
      <main className="relative">
        <PageHead title={`${title} | Design | Rafael Pilartes`} description={summary || t('description')} path={`/design/${work.slug}`} image={work.cover_url ? { url: work.cover_url, alt: title } : undefined} />
        <DesignCase work={work} blocks={blocks} />
      </main>
    )
  }

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex)
      toast.success(t('copied', { hex }))
    } catch {
      /* clipboard can be blocked; the hex is visible anyway */
    }
  }

  return (
    <main className="container relative pb-28 pt-32">
      <PageHead title={`${title} | Design | Rafael Pilartes`} description={summary || t('description')} path={`/design/${work.slug}`} image={work.cover_url ? { url: work.cover_url, alt: title } : undefined} />

      <Link to="/design" className="inline-flex items-center gap-2 font-mono text-sm text-white/60 hover:text-accent-text">
        <HiArrowNarrowLeft /> {t('back')}
      </Link>

      <header className="mt-8 flex max-w-3xl flex-col gap-4">
        <span className="font-mono text-sm text-accent-text">{work.category ?? `../${t('subtitle')}`}</span>
        <h1 className="h3 text-white">{title}</h1>
        {summary && <p className="!leading-relaxed text-white/60">{summary}</p>}
        <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-2 font-mono text-sm">
          {work.client_name && (
            <div className="flex gap-2"><dt className="text-white/40">{t('client')}</dt><dd className="text-white/80">{work.client_name}</dd></div>
          )}
          {work.year && (
            <div className="flex gap-2"><dt className="text-white/40">{t('year')}</dt><dd className="text-white/80">{work.year}</dd></div>
          )}
        </dl>
      </header>

      {work.cover_url && (
        <img src={work.cover_url} alt="" className="mt-10 aspect-[16/9] w-full rounded-2xl object-cover" />
      )}

      <div className="mt-12">
        {brief && (
          <Section label={t('sections.brief')}>
            <Prose text={brief} />
          </Section>
        )}

        {(inspiration || work.inspiration_images.length > 0) && (
          <Section label={t('sections.inspiration')}>
            {inspiration && <Prose text={inspiration} />}
            {work.inspiration_images.length > 0 && (
              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
                {work.inspiration_images.map(url => (
                  <img key={url} src={url} alt="" loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
                ))}
              </div>
            )}
          </Section>
        )}

        {work.logo_svg && (
          <Section label={t('sections.construction')}>
            <div className="grid items-center gap-10 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 [background-image:linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] [background-size:24px_24px]">
                <div className="mx-auto aspect-square w-full max-w-sm"><LogoConstruction svg={work.logo_svg} label={title} /></div>
              </div>
              {construction && <Prose text={construction} />}
            </div>
          </Section>
        )}

        {work.palette.length > 0 && (
          <Section label={t('sections.palette')}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {work.palette.map(color => (
                <li key={color.hex}>
                  <button
                    type="button"
                    onClick={() => copyHex(color.hex)}
                    aria-label={t('copyHex', { hex: color.hex })}
                    className="flex w-full flex-col overflow-hidden rounded-xl border border-white/10 text-left transition-colors hover:border-accent/50"
                  >
                    <span className="h-24 w-full" style={{ background: color.hex }} />
                    <span className="flex flex-col gap-0.5 p-3">
                      <span className="text-sm font-medium text-white">{color.name}</span>
                      <span className="font-mono text-xs text-white/50">{color.hex}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {work.typography.length > 0 && (
          <Section label={t('sections.typography')}>
            <ul className="grid gap-4 md:grid-cols-2">
              {work.typography.map(face => (
                <li key={`${face.role}-${face.family}`} className="flex flex-col gap-3 rounded-xl border border-white/10 p-6">
                  <span className="font-mono text-xs text-white/50">{face.role}</span>
                  <span className="text-5xl text-white" style={{ fontFamily: `"${face.family}", sans-serif` }}>Aa</span>
                  <span className="text-lg text-white/80">{face.family}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {work.applications.length > 0 && (
          <Section label={t('sections.applications')}>
            <div className="grid gap-4 md:grid-cols-2">
              {work.applications.map(application => (
                <figure key={application.url} className="flex flex-col gap-2">
                  <img src={application.url} alt={application.caption ?? ''} loading="lazy" className="w-full rounded-xl object-cover" />
                  {application.caption && <figcaption className="text-sm text-white/50">{application.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </Section>
        )}
      </div>
    </main>
  )
}
