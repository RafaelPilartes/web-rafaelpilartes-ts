import { ReactNode } from 'react'

export interface ServiceProps {
  id?: string
  icon?: string | ReactNode | any
  title: string
  description: string
  created_at?: Date
  updated_at?: Date
}

export interface CustomerProps {
  id?: string
  photo: string
  name: string
  description: string
  occupation: string
  created_at?: Date | string
  updated_at?: Date
}

export interface TestimonialProps {
  id?: string
  photo: string
  name: string
  description: string
  occupation: string
  created_at?: Date | string
  updated_at?: Date
}

export interface QualityProps {
  id?: string
  icon_svg: string
  name: string
  description: string
  created_at?: Date
  updated_at?: Date
}

export interface BlogCategoryProps {
  id?: string
  name: string
  slug: string
  color?: string
  description?: string
  created_at?: Date | string
  updated_at?: Date
}

export interface BlogPostProps {
  id?: string
  title: string
  slug: string
  category_id?: string
  category?: BlogCategoryProps
  cover_image: string
  author_id?: string
  author_name?: string
  author_avatar?: string
  excerpt: string
  content: {
    raw: any
    text?: string
  }
  published_at?: Date | string
  created_at?: Date
  updated_at?: Date
}

export interface DesignColor {
  name: string
  hex: string
}

export interface DesignTypeface {
  role: string
  family: string
}

export interface DesignApplication {
  url: string
  caption?: string
}

/** Category of a design work: filters /design and picks the preset of blocks. */
export type DesignWorkKind = 'identity' | 'logo' | 'logo_redraw' | 'rebrand' | 'social'

/** Sector a project or design work belongs to (home orbit). */
export type Sector = 'recruitment' | 'mobility' | 'security' | 'education' | 'health' | 'commerce' | 'media' | 'tourism' | 'events' | 'food' | 'community' | 'accessibility'

export const SECTORS: Sector[] = ['recruitment', 'mobility', 'security', 'education', 'health', 'commerce', 'media', 'tourism', 'events', 'food', 'community', 'accessibility']

export const DESIGN_WORK_KINDS: DesignWorkKind[] = ['identity', 'logo', 'logo_redraw', 'rebrand', 'social']

export type DesignBlockType =
  | 'cover'
  | 'brief'
  | 'before_after'
  | 'construction'
  | 'rejected'
  | 'variations'
  | 'icon'
  | 'color'
  | 'typography'
  | 'graphic'
  | 'mockups'
  | 'posts'
  | 'closing'

/**
 * Block content. Text fields come in pairs (`title` EN, `title_pt` PT);
 * images, hex values and SVG markup are shared. Lists hold objects with the
 * same convention. See src/lib/design/blocks.ts for the fields of each type.
 */
export type DesignBlockData = Record<string, unknown>

export interface DesignWorkBlockProps {
  id?: string
  work_id: string
  type: DesignBlockType
  position: number
  data?: DesignBlockData
  created_at?: Date
  updated_at?: Date
}

export interface DesignWorkProps {
  id?: string
  slug: string
  kind?: DesignWorkKind
  sector?: Sector | null
  title: string
  title_pt?: string | null
  client_name?: string | null
  year?: number | null
  category?: string | null
  summary?: string | null
  summary_pt?: string | null
  cover_url?: string | null
  brief?: string | null
  brief_pt?: string | null
  inspiration?: string | null
  inspiration_pt?: string | null
  inspiration_images?: string[]
  logo_svg?: string | null
  construction_notes?: string | null
  construction_notes_pt?: string | null
  palette?: DesignColor[]
  typography?: DesignTypeface[]
  applications?: DesignApplication[]
  is_published?: boolean
  sort_order?: number
  created_at?: Date
  updated_at?: Date
}
