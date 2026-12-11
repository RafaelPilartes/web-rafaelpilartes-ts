import { supabase } from '@/config/supabase'
import { IDashboardRepository } from '@/core/interfaces/IDashboardRepository'
import {
  DashboardActivity,
  DashboardActivityKind,
  DashboardSummaryEntity
} from '@/core/entities/DashboardSummaryEntity'

type CountQuery = PromiseLike<{ count: number | null; error: { message: string } | null }>

const count = async (query: CountQuery): Promise<number> => {
  const { count: total, error } = await query
  if (error) throw new Error(error.message)
  return total ?? 0
}

const head = (table: string) => supabase.from(table).select('id', { count: 'exact', head: true })

const latest = async (
  table: string,
  kind: DashboardActivityKind,
  titleColumn: string
): Promise<DashboardActivity[]> => {
  const { data, error } = await supabase
    .from(table)
    .select(`id, ${titleColumn}, updated_at`)
    .order('updated_at', { ascending: false, nullsFirst: false })
    .limit(5)
  if (error) throw new Error(error.message)
  return (data ?? []).map((row: any) => ({
    kind,
    id: row.id,
    title: row[titleColumn] ?? '—',
    updatedAt: row.updated_at
  }))
}

const firstValue = async (table: string, column: string, filter?: (q: any) => any) => {
  let query: any = supabase.from(table).select(column).order(column, { ascending: false, nullsFirst: false }).limit(1)
  if (filter) query = filter(query)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data?.[0]?.[column] as string | undefined) ?? null
}

export class SupabaseDashboardDAO implements IDashboardRepository {
  async getSummary(): Promise<DashboardSummaryEntity> {
    const [
      projectsPublished,
      projectsDrafts,
      postsPublished,
      postsDrafts,
      lastPublishedAt,
      testimonials,
      lastTestimonialAt,
      technologies,
      certificates,
      experiences,
      customers,
      recentProjects,
      recentPosts,
      recentTestimonials
    ] = await Promise.all([
      count(head('projects').eq('is_published', true)),
      count(head('projects').eq('is_published', false)),
      count(head('blog_posts').not('published_at', 'is', null)),
      count(head('blog_posts').is('published_at', null)),
      firstValue('blog_posts', 'published_at', q => q.not('published_at', 'is', null)),
      count(head('testimonials')),
      firstValue('testimonials', 'created_at'),
      count(head('technologies')),
      count(head('certificates')),
      count(head('work_experiences')),
      count(head('customers')),
      latest('projects', 'project', 'title'),
      latest('blog_posts', 'post', 'title'),
      latest('testimonials', 'testimonial', 'name')
    ])

    const recent = [...recentProjects, ...recentPosts, ...recentTestimonials]
      .filter(item => item.updatedAt)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 6)

    return {
      projects: { published: projectsPublished, drafts: projectsDrafts },
      posts: { published: postsPublished, drafts: postsDrafts, lastPublishedAt },
      testimonials: { total: testimonials, lastCreatedAt: lastTestimonialAt },
      portfolio: { technologies, certificates, experiences, customers },
      recent,
      lastUpdatedAt: recent[0]?.updatedAt ?? null
    }
  }
}
