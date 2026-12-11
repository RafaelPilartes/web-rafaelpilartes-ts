export type DashboardActivityKind = 'project' | 'post' | 'testimonial'

export interface DashboardActivity {
  kind: DashboardActivityKind
  id: string
  title: string
  updatedAt: string
}

/** Real numbers for the admin dashboard, read in one round of queries. */
export interface DashboardSummaryEntity {
  projects: { published: number; drafts: number }
  posts: { published: number; drafts: number; lastPublishedAt: string | null }
  testimonials: { total: number; lastCreatedAt: string | null }
  portfolio: { technologies: number; certificates: number; experiences: number; customers: number }
  /** Most recently changed records across projects, posts and testimonials. */
  recent: DashboardActivity[]
  /** Latest change of any record above. */
  lastUpdatedAt: string | null
}
