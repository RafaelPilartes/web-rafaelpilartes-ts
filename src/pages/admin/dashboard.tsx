import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  ExternalLink,
  FileText,
  FolderOpen,
  Layers,
  MessageSquare,
  PenLine,
  Plus,
  RefreshCw,
  type LucideIcon
} from 'lucide-react'
import { useDashboardViewModel } from '@/viewModels/dashboard.viewmodel'
import { useAuthViewModel } from '@/viewModels/auth.viewmodel'
import { DashboardActivity } from '@/core/entities/DashboardSummaryEntity'

const dateFormatter = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' })
const formatDate = (value: string | null | undefined) => (value ? dateFormatter.format(new Date(value)) : '—')

const ACTIVITY: Record<DashboardActivity['kind'], { label: string; path: (id: string) => string }> = {
  project: { label: 'Projeto', path: id => `/admin/projects/${id}/edit` },
  post: { label: 'Artigo', path: id => `/admin/blog/${id}/edit` },
  testimonial: { label: 'Testemunho', path: () => '/admin/testimonials' }
}

const SHORTCUTS: { label: string; to: string; Icon: LucideIcon; external?: boolean }[] = [
  { label: 'Escrever artigo', to: '/admin/blog/new', Icon: PenLine },
  { label: 'Adicionar projeto', to: '/admin/projects/new', Icon: Plus },
  { label: 'Novo testemunho', to: '/admin/testimonials', Icon: MessageSquare },
  { label: 'Abrir o site', to: '/', Icon: ExternalLink, external: true }
]

function StatCard({
  title,
  Icon,
  value,
  caption,
  to,
  children
}: {
  title: string
  Icon: LucideIcon
  value: number | string
  caption: string
  to: string
  children?: React.ReactNode
}) {
  return (
    <Link to={to} className="dash-card group flex flex-col gap-3 p-5 no-underline">
      <div className="flex items-center justify-between">
        <span className="dash-kicker">{title}</span>
        <Icon size={18} aria-hidden style={{ color: 'var(--dash-accent-text)' }} />
      </div>
      <span className="dash-value text-3xl font-semibold" style={{ color: 'var(--dash-text)' }}>{value}</span>
      <span className="text-xs" style={{ color: 'var(--dash-text-muted)' }}>{caption}</span>
      {children}
    </Link>
  )
}

function Bar({ value, total }: { value: number; total: number }) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--dash-surface-hover)' }}>
      <div className="h-full rounded-full" style={{ width: `${percent}%`, background: 'var(--dash-accent)' }} />
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true" aria-label="A carregar">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="dash-card-static flex flex-col gap-3 p-5">
          <div className="dash-skeleton h-3 w-20 rounded" />
          <div className="dash-skeleton h-8 w-16 rounded" />
          <div className="dash-skeleton h-3 w-32 rounded" />
        </div>
      ))}
    </div>
  )
}

export default function AdminDashboardPage() {
  const { summary } = useDashboardViewModel()
  const { useCurrentUser } = useAuthViewModel()
  const { data: user } = useCurrentUser()
  const { data, isLoading, isError, refetch, isFetching } = summary

  const firstName = (user?.user_metadata?.name as string | undefined)?.split(' ')[0]
  const today = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="dash-kicker capitalize">{today}</p>
          <h1 className="dash-page-title">Olá{firstName ? `, ${firstName}` : ''}</h1>
          <p className="dash-page-subtitle">
            {data
              ? `O site tem ${data.projects.published} projetos e ${data.posts.published} artigos no ar.`
              : 'Resumo do que está no site.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/projects/new" className="dash-btn dash-btn-secondary dash-btn-sm">
            <Plus size={14} /> Novo projeto
          </Link>
          <Link to="/admin/blog/new" className="dash-btn dash-btn-primary dash-btn-sm">
            <PenLine size={14} /> Novo artigo
          </Link>
        </div>
      </div>

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError || !data ? (
        <div className="dash-card-static flex flex-col items-start gap-3 p-6" role="alert">
          <p className="font-medium" style={{ color: 'var(--dash-text)' }}>Não foi possível carregar o resumo.</p>
          <p className="text-sm" style={{ color: 'var(--dash-text-muted)' }}>Verifica a ligação e tenta de novo.</p>
          <button type="button" onClick={() => refetch()} className="dash-btn dash-btn-secondary dash-btn-sm" disabled={isFetching}>
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} /> Tentar de novo
          </button>
        </div>
      ) : (
        <>
          {/* Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Projetos"
              Icon={FolderOpen}
              value={data.projects.published}
              caption={`${data.projects.published} publicados · ${data.projects.drafts} rascunhos`}
              to="/admin/projects"
            >
              <Bar value={data.projects.published} total={data.projects.published + data.projects.drafts} />
            </StatCard>
            <StatCard
              title="Artigos"
              Icon={FileText}
              value={data.posts.published}
              caption={`${data.posts.drafts} rascunhos · último publicado ${formatDate(data.posts.lastPublishedAt)}`}
              to="/admin/blog"
            >
              <Bar value={data.posts.published} total={data.posts.published + data.posts.drafts} />
            </StatCard>
            <StatCard
              title="Testemunhos"
              Icon={MessageSquare}
              value={data.testimonials.total}
              caption={`Último a ${formatDate(data.testimonials.lastCreatedAt)}`}
              to="/admin/testimonials"
            />
            <StatCard
              title="Portefólio"
              Icon={Layers}
              value={data.portfolio.technologies}
              caption={`tecnologias · ${data.portfolio.certificates} certificados · ${data.portfolio.experiences} experiências · ${data.portfolio.customers} clientes`}
              to="/admin/technologies"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            {/* Last updates */}
            <section className="dash-card-static flex min-w-0 flex-col p-5" aria-labelledby="dash-recent">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 id="dash-recent" className="text-base font-semibold" style={{ color: 'var(--dash-text)' }}>Última atualização</h2>
                <span className="dash-mono text-xs" style={{ color: 'var(--dash-text-muted)' }}>{formatDate(data.lastUpdatedAt)}</span>
              </div>
              {data.recent.length === 0 ? (
                <p className="dash-empty py-6 text-sm">Ainda não há alterações registadas.</p>
              ) : (
                <ul className="flex flex-col">
                  {data.recent.map(item => (
                    <li key={`${item.kind}-${item.id}`}>
                      <Link to={ACTIVITY[item.kind].path(item.id)} className="dash-list-row flex items-center gap-3 no-underline">
                        <span className="dash-badge dash-badge-neutral shrink-0">{ACTIVITY[item.kind].label}</span>
                        <span className="min-w-0 flex-1 truncate text-sm" style={{ color: 'var(--dash-text)' }}>{item.title}</span>
                        <span className="dash-mono hidden shrink-0 text-xs sm:block" style={{ color: 'var(--dash-text-muted)' }}>{formatDate(item.updatedAt)}</span>
                        <ArrowUpRight size={14} aria-hidden style={{ color: 'var(--dash-text-faint)' }} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Shortcuts */}
            <section className="dash-card-static flex flex-col p-5" aria-labelledby="dash-shortcuts">
              <h2 id="dash-shortcuts" className="mb-3 text-base font-semibold" style={{ color: 'var(--dash-text)' }}>Atalhos</h2>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                {SHORTCUTS.map(({ label, to, Icon, external }) =>
                  external ? (
                    <a key={label} href={to} target="_blank" rel="noopener" className="dash-quick-action">
                      <Icon size={16} aria-hidden /> {label}
                    </a>
                  ) : (
                    <Link key={label} to={to} className="dash-quick-action">
                      <Icon size={16} aria-hidden /> {label}
                    </Link>
                  )
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  )
}
