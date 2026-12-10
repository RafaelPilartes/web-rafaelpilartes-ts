import { ProjectEntity } from '@/core/entities/portfolio/ProjectEntity'
import { ProjectSectionProps } from '@/types/database/portfolio'

/** Base columns hold English; *_pt columns hold Portuguese. */
const isPortuguese = (language?: string) => !!language && language.toLowerCase().startsWith('pt')

const pick = <T,>(pt: T | null | undefined, base: T): T => {
  if (pt === null || pt === undefined) return base
  if (typeof pt === 'string' && pt.trim() === '') return base
  if (Array.isArray(pt) && pt.length === 0) return base
  return pt
}

const localizeSection = (section: ProjectSectionProps): ProjectSectionProps => ({
  ...section,
  title: pick(section.title_pt, section.title),
  subtitle: pick(section.subtitle_pt, section.subtitle),
  description: section.description_pt?.text ? section.description_pt : section.description,
  items: pick(section.items_pt, section.items)
})

/**
 * Returns the project with its visible text in the requested language.
 * Falls back to English field by field when the Portuguese one is empty.
 */
export const localizeProject = (project: ProjectEntity, language?: string): ProjectEntity => {
  if (!isPortuguese(language)) return project

  return new ProjectEntity({
    ...project,
    id: project.id,
    title: pick(project.title_pt, project.title),
    highlight: pick(project.highlight_pt, project.highlight),
    short_description: pick(project.short_description_pt, project.short_description),
    description: project.description_pt?.text ? project.description_pt : project.description,
    sections: project.sections?.map(localizeSection)
  })
}
