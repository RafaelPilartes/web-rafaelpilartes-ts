import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { DESIGN_WORK_KINDS, DesignWorkKind } from '@/types/database/content'
import { cn } from '@/lib/tailwind-merge'
import { usePublishedDesignWorks } from '@/viewModels/design-work.viewmodel'
import { DesignWorkCard } from '@/components/main/page/design/DesignWorkCard'

export default function DesignPage() {
  const { t } = useTranslation('design')
  const { data: allWorks = [], isLoading } = usePublishedDesignWorks()
  // The category lives in the URL (?category=identity) so a filtered list can be shared.
  const [params, setParams] = useSearchParams()
  const requested = params.get('category') as DesignWorkKind | null
  const active = requested && DESIGN_WORK_KINDS.includes(requested) ? requested : null
  const available = DESIGN_WORK_KINDS.filter(kind => allWorks.some(work => work.kind === kind))
  const works = active ? allWorks.filter(work => work.kind === active) : allWorks
  const select = (kind: DesignWorkKind | null) => setParams(kind ? { category: kind } : {}, { replace: true })

  return (
    <main className="container relative pb-28 pt-32">
      <div className="flex max-w-2xl flex-col gap-3">
        <span className="font-mono text-sm text-accent-text">{`../${t('subtitle')}`}</span>
        <h1 className="h3 text-white">{t('title')}</h1>
        <p className="!leading-relaxed text-white/60">{t('description')}</p>
      </div>

      {available.length > 1 && (
        <div role="group" aria-label={t('filter')} className="mt-10 flex flex-wrap gap-2">
          {[null, ...available].map(kind => {
            const current = kind === active
            return (
              <button
                key={kind ?? 'all'}
                type="button"
                aria-pressed={current}
                onClick={() => select(kind)}
                className={cn(
                  'rounded-full border px-4 py-2 font-mono text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
                  current ? 'border-accent bg-accent text-white' : 'border-white/15 text-white/70 hover:border-accent/50 hover:text-white'
                )}
              >
                {kind ? t(`kinds.${kind}`) : t('kinds.all')}
              </button>
            )
          })}
        </div>
      )}

      {isLoading ? (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map(index => (
            <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
      ) : works.length === 0 ? (
        <p className="mt-12 text-white/60">{t('empty')}</p>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {works.map(work => (
            <DesignWorkCard key={work.id} work={work} />
          ))}
        </div>
      )}
    </main>
  )
}
