import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { HiArrowNarrowRight } from 'react-icons/hi'
import { usePublishedDesignWorks } from '@/viewModels/design-work.viewmodel'
import { DesignWorkCard } from '@/components/main/page/design/DesignWorkCard'

/** Home: designer side. Renders nothing until at least one work is published. */
export const HomeDesign = () => {
  const { t } = useTranslation('design')
  const { data: works = [] } = usePublishedDesignWorks(3)
  if (works.length === 0) return null

  return (
    <section id="design" className="container relative py-20">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="flex max-w-2xl flex-col gap-3">
          <span className="font-mono text-sm text-accent-text">{`../${t('subtitle')}`}</span>
          <h2 className="h3 text-white">{t('homeTitle')}</h2>
          <p className="!leading-relaxed text-white/60">{t('homeDescription')}</p>
        </div>
        <Link to="/design" className="inline-flex shrink-0 items-center gap-2 font-mono text-sm text-accent-text hover:underline">
          {t('seeAll')} <HiArrowNarrowRight />
        </Link>
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {works.map(work => (
          <DesignWorkCard key={work.id} work={work} />
        ))}
      </div>
    </section>
  )
}
