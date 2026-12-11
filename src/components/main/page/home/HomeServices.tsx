import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { RxArrowTopRight } from 'react-icons/rx'
import { Globe, Plus, Server, Smartphone, PenTool, Wrench, type LucideIcon } from 'lucide-react'
import { ButtonBase } from '../../../../components/main/ButtonBase'
import { useServiceViewModel } from '@/viewModels/service.viewmodel'
import { useProjectViewModel } from '@/viewModels/project.viewmodel'
import { ServiceEntity } from '@/core/entities/content/ServiceEntity'
import { Skeleton } from '../../ui/Skeleton'
import { cn } from '@/lib/tailwind-merge'
import { ServicePreview, type ServicePreviewKind } from './ServicePreview'

type ServiceDetails = { Icon: LucideIcon; tags: string[]; preview: ServicePreviewKind }

/** Presentation per service icon key stored in the CMS (`services.icon`). */
const SERVICE_DETAILS: Record<string, ServiceDetails> = {
  Globe: { Icon: Globe, tags: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase'], preview: 'browser' },
  Smartphone: { Icon: Smartphone, tags: ['React Native', 'Expo', 'TypeScript', 'Firebase'], preview: 'phone' },
  Server: { Icon: Server, tags: ['Node.js', 'Fastify', 'PostgreSQL', 'Supabase', 'REST'], preview: 'api' },
  PenTool: { Icon: PenTool, tags: ['Figma', 'Design system', 'UI/UX', 'Branding'], preview: 'design' }
}
const FALLBACK_DETAILS: ServiceDetails = { Icon: Wrench, tags: [], preview: 'browser' }

const detailsFor = (service: ServiceEntity): ServiceDetails =>
  (typeof service.icon === 'string' && SERVICE_DETAILS[service.icon]) || FALLBACK_DETAILS

export const HomeServices = () => {
  const { t } = useTranslation('home')
  const navigate = useNavigate()
  const baseId = useId()
  const { getAllServices } = useServiceViewModel()
  const { getPublishedProjects } = useProjectViewModel()
  const { data: response, isLoading, isError } = getAllServices(4)
  // Same query as the projects section, so it is served from cache.
  const { data: projectsResponse } = getPublishedProjects(3)
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const services = response?.data || []
  const projectScreens = (projectsResponse?.data || []).map(project => project.thumbnail?.url)

  if (isError) return null

  return (
    <section id="services" className="container relative py-20">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {/* Heading column */}
        <div className="flex flex-col items-start gap-4 lg:sticky lg:top-28 lg:self-start">
          <span className="font-mono text-sm text-accent-text">{`../${t('services.badge')}`}</span>
          <h2 className="h3 text-white">
            {t('services.titlePrefix')}{' '}
            <span className="text-accent-text">{t('services.titleAccent')}</span>
          </h2>
          <p className="max-w-md !leading-relaxed text-white/60">{t('services.subtitle')}</p>
          <ButtonBase onClick={() => navigate('/services')} className="mt-4">
            {t('services.viewAll')}
            <RxArrowTopRight className="ml-1" />
          </ButtonBase>
        </div>

        {/* Accordion */}
        <div className="border-t border-white/10">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-5 border-b border-white/10 py-6">
                <Skeleton className="h-4 w-6" />
                <Skeleton className="h-6 w-2/3" />
              </div>
            ))
          ) : services.length === 0 ? (
            <p className="py-10 text-center text-white/50">{t('services.empty')}</p>
          ) : (
            services.map((service, index) => {
              const { Icon, tags, preview } = detailsFor(service)
              const isOpen = openIndex === index
              const panelId = `${baseId}-panel-${index}`
              const buttonId = `${baseId}-button-${index}`
              const image = preview === 'phone' ? projectScreens[1] ?? projectScreens[0] : projectScreens[0]

              return (
                <div key={service.id ?? index} className="border-b border-white/10">
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="group flex w-full items-center gap-4 py-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:gap-6"
                    >
                      <span className={cn('font-mono text-sm transition-colors', isOpen ? 'text-accent-text' : 'text-white/30')}>
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={cn(
                          'min-w-0 flex-1 text-lg font-semibold transition-colors sm:text-2xl',
                          isOpen ? 'text-white' : 'text-white/70 group-hover:text-white'
                        )}
                      >
                        {service.title}
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                          isOpen ? 'rotate-45 border-accent bg-accent text-white' : 'border-white/15 text-white/60 group-hover:border-accent/60'
                        )}
                      >
                        <Plus size={16} />
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-6 pb-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] sm:pl-10 sm:pr-2">
                          <div className="flex flex-col gap-5">
                            <Icon aria-hidden className="h-6 w-6 text-accent-text" />
                            <p className="text-sm !leading-relaxed text-white/70">{service.description}</p>
                            {tags.length > 0 && (
                              <div className="flex flex-col gap-2">
                                <span className="font-mono text-xs text-white/40">{t('services.stackLabel')}</span>
                                <ul className="flex flex-wrap gap-2">
                                  {tags.map(tag => (
                                    <li
                                      key={tag}
                                      className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-xs text-white/70"
                                    >
                                      {tag}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                          <ServicePreview kind={preview} image={image} label={t('services.previewLabel')} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })
          )}
        </div>
      </div>
    </section>
  )
}
