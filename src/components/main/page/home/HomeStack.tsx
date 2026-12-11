import { useTranslation } from 'react-i18next'
import { SiFigma, SiFirebase, SiMongodb, SiNodedotjs, SiPhp, SiPrisma, SiPython, SiReact, SiSupabase } from 'react-icons/si'
import { TbBrandReactNative } from 'react-icons/tb'
import RadialOrbitalTimeline, { TimelineItem } from '@/components/ui/radial-orbital-timeline'
import { BrandLogo } from '@/components/common/BrandLogo'
import { useTechnologyUsage } from '@/viewModels/technology.viewmodel'

/**
 * The orbit's technologies. `matches` are the names in the technologies table
 * whose project links count for that node (e.g. SQL/Prisma = PostgreSQL,
 * Prisma, MySQL). The usage copy lives in locales/home.json (stack.items).
 */
const STACK = [
  { key: 'reactNative', title: 'React Native', icon: TbBrandReactNative, matches: ['React Native', 'Expo'] },
  { key: 'react', title: 'React', icon: SiReact, matches: ['React.js', 'React', 'Next.js'] },
  { key: 'node', title: 'Node.js', icon: SiNodedotjs, matches: ['Node.js', 'Fastify'] },
  { key: 'supabase', title: 'Supabase', icon: SiSupabase, matches: ['Supabase'] },
  { key: 'firebase', title: 'Firebase', icon: SiFirebase, matches: ['Firebase'] },
  { key: 'mongodb', title: 'MongoDB', icon: SiMongodb, matches: ['MongoDB'] },
  { key: 'sql', title: 'SQL/Prisma', icon: SiPrisma, matches: ['PostgreSQL', 'Prisma', 'MySQL', 'SQL'] },
  { key: 'php', title: 'PHP', icon: SiPhp, matches: ['PHP', 'WordPress'] },
  { key: 'python', title: 'Python', icon: SiPython, matches: ['Python'] },
  { key: 'figma', title: 'Figma', icon: SiFigma, matches: ['Figma'] }
] as const

/** Home "Stack and tools": "rafael" in the centre, the stack in orbit; each card shows real project links. */
export const HomeStack = () => {
  const { t, i18n } = useTranslation('home')
  const isPt = i18n.language?.startsWith('pt')
  const { data: usage = [] } = useTechnologyUsage()

  const projectsFor = (matches: readonly string[]) => {
    const seen = new Map<string, { label: string; href: string }>()
    usage
      .filter(tech => matches.some(name => name.toLowerCase() === tech.name.toLowerCase()))
      .flatMap(tech => tech.projects)
      .forEach(project => {
        seen.set(project.id, { label: (isPt && project.title_pt) || project.title, href: `/works/details/${project.id}/${project.slug}` })
      })
    return [...seen.values()]
  }

  const withProjects = STACK.map((tech, index) => ({ ...tech, id: index + 1, projects: projectsFor(tech.matches) }))

  const items: TimelineItem[] = withProjects.map(tech => {
    const hrefs = new Set(tech.projects.map(project => project.href))
    // Related = other technologies that share at least one project with this one.
    const relatedIds = withProjects.filter(other => other.id !== tech.id && other.projects.some(project => hrefs.has(project.href))).map(other => other.id)
    return {
      id: tech.id,
      title: tech.title,
      icon: tech.icon,
      category: t(`stack.items.${tech.key}.category`),
      content: t(`stack.items.${tech.key}.use`),
      date: t('stack.projectCount', { count: tech.projects.length }),
      relatedIds,
      energy: Math.min(100, 30 + tech.projects.length * 12),
      projects: tech.projects
    }
  })

  return (
    <section id="stack" className="container relative py-20">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
        <span className="font-mono text-sm text-accent-text">{`../${t('stack.subtitle')}`}</span>
        <h2 className="h3 text-white">{t('stack.title')}</h2>
        <p className="!leading-relaxed text-white/60">{t('stack.description')}</p>
      </div>
      <div className="relative mx-auto mt-6 h-[560px] w-full max-w-3xl md:h-[640px]">
        <RadialOrbitalTimeline
          timelineData={items}
          center={<BrandLogo variant="wordmark" surface="dark" height={24} alt="rafael" />}
          labels={{ related: t('stack.related'), projects: t('stack.projects'), noProjects: t('stack.noProjects') }}
        />
      </div>
    </section>
  )
}
