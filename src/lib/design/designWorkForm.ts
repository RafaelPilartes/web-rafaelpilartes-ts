import { DesignWorkEntity } from '@/core/entities/content/DesignWorkEntity'
import { DESIGN_WORK_KINDS, SECTORS, DesignApplication, DesignColor, DesignTypeface } from '@/types/database/content'

/**
 * The admin form edits the structured fields as plain lines:
 * - palette:       "Wine #C22A3A"
 * - typography:    "Headings: Poppins"
 * - applications:  "https://…/card.png | Business card"
 * - inspiration:   one image URL per line
 */
export type DesignWorkFormRow = Record<string, string> & { id: string }

const lines = (value: string | undefined) =>
  (value ?? '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)

export const parsePalette = (value?: string): DesignColor[] =>
  lines(value).flatMap(line => {
    const match = line.match(/^(.*?)\s*(#[0-9a-f]{3,8})$/i)
    return match ? [{ name: match[1].trim() || match[2].toUpperCase(), hex: match[2].toUpperCase() }] : []
  })

export const parseTypography = (value?: string): DesignTypeface[] =>
  lines(value).map(line => {
    const [role, ...rest] = line.split(':')
    return rest.length ? { role: role.trim(), family: rest.join(':').trim() } : { role: '', family: role.trim() }
  })

export const parseApplications = (value?: string): DesignApplication[] =>
  lines(value).map(line => {
    const [url, caption] = line.split('|').map(part => part.trim())
    return caption ? { url, caption } : { url }
  })

export const toDesignWorkFormRow = (work: DesignWorkEntity): DesignWorkFormRow => ({
  id: work.id,
  title: work.title,
  title_pt: work.title_pt ?? '',
  slug: work.slug,
  kind: work.kind,
  sector: work.sector ?? '',
  client_name: work.client_name ?? '',
  year: work.year ? String(work.year) : '',
  category: work.category ?? '',
  is_published: work.is_published ? 'true' : 'false',
  sort_order: String(work.sort_order ?? 0),
  cover_url: work.cover_url ?? '',
  summary: work.summary ?? '',
  summary_pt: work.summary_pt ?? '',
  brief: work.brief ?? '',
  brief_pt: work.brief_pt ?? '',
  inspiration: work.inspiration ?? '',
  inspiration_pt: work.inspiration_pt ?? '',
  inspiration_images: work.inspiration_images.join('\n'),
  logo_svg: work.logo_svg ?? '',
  construction_notes: work.construction_notes ?? '',
  construction_notes_pt: work.construction_notes_pt ?? '',
  palette: work.palette.map(color => `${color.name} ${color.hex}`).join('\n'),
  typography: work.typography.map(face => (face.role ? `${face.role}: ${face.family}` : face.family)).join('\n'),
  applications: work.applications.map(app => (app.caption ? `${app.url} | ${app.caption}` : app.url)).join('\n')
})

const orNull = (value?: string) => (value && value.trim() ? value.trim() : null)

export const fromDesignWorkForm = (values: Record<string, any>) => ({
  title: String(values.title ?? '').trim(),
  title_pt: orNull(values.title_pt),
  slug: String(values.slug ?? '').trim(),
  kind: DESIGN_WORK_KINDS.includes(values.kind) ? values.kind : 'identity',
  sector: SECTORS.includes(values.sector) ? values.sector : null,
  client_name: orNull(values.client_name),
  year: values.year ? Number.parseInt(values.year, 10) || null : null,
  category: orNull(values.category),
  is_published: values.is_published === 'true',
  sort_order: Number.parseInt(values.sort_order, 10) || 0,
  cover_url: orNull(values.cover_url),
  summary: orNull(values.summary),
  summary_pt: orNull(values.summary_pt),
  brief: orNull(values.brief),
  brief_pt: orNull(values.brief_pt),
  inspiration: orNull(values.inspiration),
  inspiration_pt: orNull(values.inspiration_pt),
  inspiration_images: lines(values.inspiration_images),
  logo_svg: orNull(values.logo_svg),
  construction_notes: orNull(values.construction_notes),
  construction_notes_pt: orNull(values.construction_notes_pt),
  palette: parsePalette(values.palette),
  typography: parseTypography(values.typography),
  applications: parseApplications(values.applications)
})
