import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { HiArrowNarrowRight } from 'react-icons/hi'
import { DesignWorkEntity } from '@/core/entities/content/DesignWorkEntity'
import { pickLocalized } from '@/lib/design/localize'

export const DesignWorkCard = ({ work }: { work: DesignWorkEntity }) => {
  const { t, i18n } = useTranslation('design')
  const isPt = i18n.language?.startsWith('pt')
  const title = pickLocalized(isPt, work.title, work.title_pt)
  const summary = pickLocalized(isPt, work.summary, work.summary_pt)
  const href = `/design/${work.slug}`

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors duration-300 hover:border-accent/40">
      <Link to={href} className="relative block aspect-[4/3] overflow-hidden bg-surface" tabIndex={-1} aria-hidden="true">
        {work.cover_url ? (
          <img src={work.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex h-full items-center justify-center gap-1.5 p-8">
            {work.palette.slice(0, 5).map(color => (
              <span key={color.hex} className="h-16 flex-1 rounded-md" style={{ background: color.hex }} />
            ))}
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="font-mono text-xs text-accent-text">{t(`kinds.${work.kind}`)}</span>
        <span className="font-mono text-xs text-white/50">
          {[work.client_name, work.year].filter(Boolean).join(' · ')}
        </span>
        <h3 className="text-lg font-semibold text-white">
          <Link to={href} className="hover:text-accent-text">{title}</Link>
        </h3>
        {summary && <p className="line-clamp-3 text-sm !leading-relaxed text-white/60">{summary}</p>}
        <Link to={href} className="mt-auto inline-flex items-center gap-2 pt-2 font-mono text-sm text-accent-text">
          {t('open')} <HiArrowNarrowRight />
        </Link>
      </div>
    </article>
  )
}
