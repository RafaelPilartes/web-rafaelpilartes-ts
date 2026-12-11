import { useTranslation } from 'react-i18next'
import { usePublishedDesignWorks } from '@/viewModels/design-work.viewmodel'
import { DesignWorkCard } from '@/components/main/page/design/DesignWorkCard'

export default function DesignPage() {
  const { t } = useTranslation('design')
  const { data: works = [], isLoading } = usePublishedDesignWorks()

  return (
    <main className="container relative pb-28 pt-32">
      <div className="flex max-w-2xl flex-col gap-3">
        <span className="font-mono text-sm text-accent-text">{`../${t('subtitle')}`}</span>
        <h1 className="h3 text-white">{t('title')}</h1>
        <p className="!leading-relaxed text-white/60">{t('description')}</p>
      </div>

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
