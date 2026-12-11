import { useTranslation } from 'react-i18next'
import { SectionTitle } from '../../../../components/main/SectionTitle'
import { ButtonBase } from '../../../../components/main/ButtonBase'
import { useProjectViewModel } from '@/viewModels/project.viewmodel'
import { useNavigate } from 'react-router-dom'
import { ProjectFolder } from './ProjectFolder'
import { Skeleton } from '../../ui/Skeleton'

export const HomeProjects = () => {
  const { t } = useTranslation('home')
  const navigate = useNavigate()
  const { getPublishedProjects } = useProjectViewModel()
  const { data: response, isLoading, isError } = getPublishedProjects(3) // Top 3

  const projects = response?.data || []

  if (isError) {
    return null // Esconde a secção se falhar
  }

  return (
    <section id="projects" className="container relative py-16">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <SectionTitle
            subtitle={t('projects.subtitle')}
            title={t('projects.sectionTitle')}
          />
          <h3 className="h2 mt-2 !leading-tight text-accent-text">
            {t('projects.heading')}
          </h3>
          <p className="mt-4 max-w-lg !leading-relaxed">{t('projects.description')}</p>
        </div>
        <ButtonBase onClick={() => navigate('/works')} className="self-start lg:self-auto">
          {t('projects.viewAll')}
        </ButtonBase>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/3] w-full rounded-2xl" />
          ))
        ) : projects.length > 0 ? (
          projects.map((project, index) => (
            <ProjectFolder key={project.id} project={project} index={index} />
          ))
        ) : (
          <div className="col-span-full rounded-xl border border-white/10 bg-white/5 p-8 text-center text-white/50">
            {t('projects.comingSoon')}
          </div>
        )}
      </div>
    </section>
  )
}
