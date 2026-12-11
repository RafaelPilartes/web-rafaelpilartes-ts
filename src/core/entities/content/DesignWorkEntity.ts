import { BaseEntity } from '@/core/entities/BaseEntity'
import {
  DesignApplication,
  DesignColor,
  DesignTypeface,
  DesignWorkKind,
  Sector,
  DesignWorkProps
} from '@/types/database/content'

/** A brand / identity case study (designer side of the portfolio). */
export class DesignWorkEntity extends BaseEntity {
  public readonly slug: string
  public readonly kind: DesignWorkKind
  public readonly sector: Sector | null
  public readonly title: string
  public readonly title_pt: string | null
  public readonly client_name: string | null
  public readonly year: number | null
  public readonly category: string | null
  public readonly summary: string | null
  public readonly summary_pt: string | null
  public readonly cover_url: string | null
  public readonly brief: string | null
  public readonly brief_pt: string | null
  public readonly inspiration: string | null
  public readonly inspiration_pt: string | null
  public readonly inspiration_images: string[]
  public readonly logo_svg: string | null
  public readonly construction_notes: string | null
  public readonly construction_notes_pt: string | null
  public readonly palette: DesignColor[]
  public readonly typography: DesignTypeface[]
  public readonly applications: DesignApplication[]
  public readonly is_published: boolean
  public readonly sort_order: number

  constructor(props: DesignWorkProps) {
    super(props.id ?? '', props.created_at, props.updated_at)
    this.slug = props.slug
    this.kind = props.kind ?? 'identity'
    this.sector = props.sector ?? null
    this.title = props.title
    this.title_pt = props.title_pt ?? null
    this.client_name = props.client_name ?? null
    this.year = props.year ?? null
    this.category = props.category ?? null
    this.summary = props.summary ?? null
    this.summary_pt = props.summary_pt ?? null
    this.cover_url = props.cover_url ?? null
    this.brief = props.brief ?? null
    this.brief_pt = props.brief_pt ?? null
    this.inspiration = props.inspiration ?? null
    this.inspiration_pt = props.inspiration_pt ?? null
    this.inspiration_images = props.inspiration_images ?? []
    this.logo_svg = props.logo_svg ?? null
    this.construction_notes = props.construction_notes ?? null
    this.construction_notes_pt = props.construction_notes_pt ?? null
    this.palette = props.palette ?? []
    this.typography = props.typography ?? []
    this.applications = props.applications ?? []
    this.is_published = props.is_published ?? false
    this.sort_order = props.sort_order ?? 0
  }
}
