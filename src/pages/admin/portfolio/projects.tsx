import { useListUrlState } from '@/lib/hooks/useListUrlState'
import { useUrlState } from '@/lib/hooks/useUrlState'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useProjectViewModel } from '@/viewModels/project.viewmodel'
import { DataTable, Column } from '@/components/admin/ui/DataTable'
import { ConfirmDialog } from '@/components/admin/ui/ConfirmDialog'
import { ProjectEntity } from '@/core/entities/portfolio/ProjectEntity'
import { Plus, Pencil, Trash2, ExternalLink, Eye, EyeOff } from 'lucide-react'
import { OrderButtons } from '@/components/admin/ui/OrderButtons'

const PAGE_SIZE = 10

type StatusFilter = 'all' | 'published' | 'draft'

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'published', label: 'Publicados' },
  { value: 'draft', label: 'Rascunhos' }
]

const statusToFilter = (status: StatusFilter): Partial<ProjectEntity> | undefined =>
  status === 'all' ? undefined : ({ is_published: status === 'published' } as Partial<ProjectEntity>)

export default function ProjectsPage() {
  const navigate = useNavigate()
  const { getAllProjects, deleteProject, isDeleting, setProjectPublished, isPublishing, moveProject, isMoving } =
    useProjectViewModel()
  const { page, pageSize, search, setPage, setPageSize, setSearch } =
    useListUrlState(PAGE_SIZE)
  const [{ status: statusParam }, setUrlState] = useUrlState({ status: 'all', page: '1' })
  const status: StatusFilter = STATUS_TABS.some(tab => tab.value === statusParam)
    ? (statusParam as StatusFilter)
    : 'all'
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const { data, isLoading } = getAllProjects(
    pageSize,
    page * pageSize,
    search || undefined,
    statusToFilter(status)
  )

  // Arrows only on the full list, so neighbours are the real neighbours on the site.
  const canReorder = !search && status === 'all'

  const columns: Column<ProjectEntity>[] = [
    {
      key: 'title',
      label: 'Projeto',
      render: item => (
        <div className="flex items-center gap-3">
          {item.thumbnail?.url && (
            <img
              src={item.thumbnail.url}
              alt=""
              className="w-10 h-10 rounded-lg object-cover shrink-0"
            />
          )}
          <div>
            <p className="font-medium text-sm" style={{ color: 'var(--dash-text)' }}>
              {item.title}
            </p>
            <p className="text-xs" style={{ color: 'var(--dash-text-muted)' }}>
              {item.short_description?.slice(0, 60)}
            </p>
          </div>
        </div>
      )
    },
    {
      key: 'is_published',
      label: 'Estado',
      width: '120px',
      render: item => (
        <span className={`dash-badge ${item.is_published ? 'dash-badge-success' : 'dash-badge-neutral'}`}>
          {item.is_published ? 'Publicado' : 'Rascunho'}
        </span>
      )
    },
    {
      key: 'category',
      label: 'Categoria',
      width: '110px',
      render: item => (
        <span className="dash-badge dash-badge-info">{item.category || '—'}</span>
      )
    },
    {
      key: 'technologies',
      label: 'Tech',
      width: '90px',
      render: item => (
        <span className="dash-badge dash-badge-neutral">
          {item.technologies?.length ?? 0}
        </span>
      )
    },
    {
      key: 'sections',
      label: 'Secções',
      width: '90px',
      render: item => (
        <span className="dash-badge dash-badge-neutral">
          {item.sections?.length ?? 0}
        </span>
      )
    },
    {
      key: 'live_project_url',
      label: 'Links',
      width: '70px',
      render: item =>
        item.live_project_url ? (
          <a
            href={item.live_project_url}
            target="_blank"
            rel="noopener"
            onClick={e => e.stopPropagation()}
            className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm"
          >
            <ExternalLink size={14} />
          </a>
        ) : (
          <span style={{ color: 'var(--dash-text-faint)' }}>—</span>
        )
    }
  ]

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteProject(deleteTarget)
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-6">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Projetos</h1>
          <p className="dash-page-subtitle">Projetos do portfólio, publicados e rascunhos. As setas mudam a ordem no site (só com a lista completa, sem pesquisa nem filtro).</p>
        </div>
        <Link to="/admin/projects/new" className="dash-btn dash-btn-primary dash-btn-sm">
          <Plus size={16} /> Novo projeto
        </Link>
      </div>

      <div className="flex gap-2" role="tablist" aria-label="Filtrar por estado">
        {STATUS_TABS.map(tab => (
          <button
            key={tab.value}
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => setUrlState({ status: tab.value, page: null })}
            className={`dash-btn dash-btn-sm ${status === tab.value ? 'dash-btn-primary' : 'dash-btn-ghost'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        total={data?.pagination?.total ?? 0}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        searchTerm={search}
        onSearchChange={setSearch}
        loading={isLoading}
        onRowClick={item => navigate(`/admin/projects/${item.id}/edit`)}
        actions={item => (
          <>
            {canReorder && (
              <OrderButtons
                position={page * pageSize + (data?.data ?? []).indexOf(item)}
                total={data?.pagination?.total ?? 0}
                disabled={isMoving}
                onMove={direction => moveProject({ id: item.id, direction })}
              />
            )}
            <button
              onClick={() => setProjectPublished({ id: item.id, isPublished: !item.is_published })}
              disabled={isPublishing}
              className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm"
              title={item.is_published ? 'Passar a rascunho' : 'Publicar'}
              aria-label={item.is_published ? 'Passar a rascunho' : 'Publicar'}
            >
              {item.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
            <button
              onClick={() => navigate(`/admin/projects/${item.id}/edit`)}
              className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm"
              title="Editar"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeleteTarget(item.id)}
              className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm"
              title="Apagar"
              style={{ color: 'var(--dash-danger)' }}
            >
              <Trash2 size={14} />
            </button>
          </>
        )}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Apagar Projeto"
        message="Tens a certeza? Esta ação apaga o projeto e as suas secções/relações de tecnologias."
        confirmLabel="Apagar"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={isDeleting}
      />
    </div>
  )
}
