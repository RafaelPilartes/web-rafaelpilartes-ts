import { useTranslation } from 'react-i18next'
import { Briefcase, Bike, ShieldCheck, GraduationCap, HeartPulse, ShoppingBag, Newspaper, Plane, CalendarDays, UtensilsCrossed, Users, Hand, type LucideIcon } from 'lucide-react'
import RadialOrbitalTimeline, { TimelineItem } from '@/components/ui/radial-orbital-timeline'
import { BrandLogo } from '@/components/common/BrandLogo'
import { useProjectViewModel } from '@/viewModels/project.viewmodel'
import { usePublishedDesignWorks } from '@/viewModels/design-work.viewmodel'
import { pickLocalized } from '@/lib/design/localize'
import { SECTORS, Sector } from '@/types/database/content'

const ICONS: Record<Sector, LucideIcon> = {
  recruitment: Briefcase,
  mobility: Bike,
  security: ShieldCheck,
  education: GraduationCap,
  health: HeartPulse,
  commerce: ShoppingBag,
  media: Newspaper,
  tourism: Plane,
  events: CalendarDays,
  food: UtensilsCrossed,
  community: Users,
  accessibility: Hand
}

/**
 * Home "Sectors I have worked in": "rafael" in the centre and, in orbit, every
 * sector with at least one published project or design work. Each card links
 * to those real pieces; nearby sectors are the ones next to it in the orbit.
 */
export const HomeSectors = () => {
  const { t, i18n } = useTranslation('home')
  const isPt = !!i18n.language?.startsWith('pt')
  const { getPublishedProjects } = useProjectViewModel()
  const { data: projectResponse } = getPublishedProjects()
  const { data: works = [] } = usePublishedDesignWorks()
  const projects = projectResponse?.data ?? []

  const sectors = SECTORS.map(sector => ({
    sector,
    projects: projects.filter(project => project.sector === sector),
    works: works.filter(work => work.sector === sector)
  })).filter(entry => entry.projects.length + entry.works.length > 0)

  if (sectors.length === 0) return null

  const items: TimelineItem[] = sectors.map((entry, index) => {
    const total = entry.projects.length + entry.works.length
    const neighbours = sectors.length > 2 ? [((index - 1 + sectors.length) % sectors.length) + 1, ((index + 1) % sectors.length) + 1] : []
    return {
      id: index + 1,
      title: t(`sectors.names.${entry.sector}`),
      icon: ICONS[entry.sector],
      category: t('sectors.subtitle'),
      date: t('sectors.count', { count: total }),
      content: '',
      relatedIds: neighbours,
      energy: Math.min(100, 30 + total * 12),
      groups: [
        { title: t('sectors.projects'), items: entry.projects.map(project => ({ label: project.title, href: `/works/details/${project.id}/${project.slug}` })) },
        { title: t('sectors.design'), items: entry.works.map(work => ({ label: pickLocalized(isPt, work.title, work.title_pt), href: `/design/${work.slug}` })) }
      ]
    }
  })

  return (
    <section id="sectors" className="container relative py-20">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
        <span className="font-mono text-sm text-accent-text">{`../${t('sectors.subtitle')}`}</span>
        <h2 className="h3 text-white">{t('sectors.title')}</h2>
        <p className="!leading-relaxed text-white/60">{t('sectors.description')}</p>
      </div>
      <div className="relative mx-auto mt-6 h-[560px] w-full max-w-3xl md:h-[640px]">
        <RadialOrbitalTimeline
          timelineData={items}
          center={<BrandLogo variant="wordmark" surface="dark" height={24} alt="rafael" />}
          labels={{ related: t('sectors.related'), empty: '' }}
        />
      </div>
    </section>
  )
}
