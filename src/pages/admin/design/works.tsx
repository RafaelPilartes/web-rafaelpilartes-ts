import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DESIGN_WORK_KINDS, DesignWorkKind, SECTORS } from '@/types/database/content'
import { Blocks } from 'lucide-react'
import { useListUrlState } from '@/lib/hooks/useListUrlState'
import { useDesignWorkViewModel } from '@/viewModels/design-work.viewmodel'
import { CrudPage } from '@/components/admin/ui/CrudPage'
import { OrderButtons } from '@/components/admin/ui/OrderButtons'
import { Column } from '@/components/admin/ui/DataTable'
import { DesignWorkFormRow, fromDesignWorkForm, toDesignWorkFormRow } from '@/lib/design/designWorkForm'
import { SECTOR_LABELS, WORK_KIND_LABELS } from '@/lib/design/blocks'

const PAGE_SIZE = 10

export default function DesignWorksPage() {
  const vm = useDesignWorkViewModel()
  const { page, pageSize, search, setPage, setPageSize, setSearch } = useListUrlState(PAGE_SIZE)
  const [kind, setKind] = useState<DesignWorkKind | ''>('')
  const { data, isLoading } = vm.getAllDesignWorks(pageSize, page * pageSize, search || undefined, kind || undefined)
  const rows = (data?.data ?? []).map(toDesignWorkFormRow)

  const columns: Column<DesignWorkFormRow>[] = [
    {
      key: 'title',
      label: 'Trabalho',
      render: item => (
        <span className="text-sm font-medium" style={{ color: 'var(--dash-text)' }}>
          {item.title}
        </span>
      )
    },
    {
      key: 'client_name',
      label: 'Cliente',
      render: item => <span className="text-sm" style={{ color: 'var(--dash-text-muted)' }}>{item.client_name || '—'}</span>
    },
    {
      key: 'kind',
      label: 'Categoria',
      render: item => <span className="text-sm" style={{ color: 'var(--dash-text-muted)' }}>{WORK_KIND_LABELS[item.kind as keyof typeof WORK_KIND_LABELS] ?? '—'}</span>
    },
    {
      key: 'id',
      label: 'Página',
      render: item => (
        <Link to={`/admin/design/${item.id}/blocks`} className="dash-btn dash-btn-secondary dash-btn-sm" onClick={event => event.stopPropagation()}>
          <Blocks size={14} /> Blocos
        </Link>
      )
    },
    {
      key: 'is_published',
      label: 'Estado',
      render: item => (
        <span className={`dash-badge ${item.is_published === 'true' ? 'dash-badge-success' : 'dash-badge-warning'}`}>
          {item.is_published === 'true' ? 'Publicado' : 'Rascunho'}
        </span>
      )
    }
  ]

  return (
    <div className="flex flex-col gap-4">
    <label className="flex w-fit items-center gap-3 text-sm" style={{ color: 'var(--dash-text-muted)' }}>
      Categoria
      <select
        className="dash-input w-auto"
        value={kind}
        onChange={event => {
          setKind(event.target.value as DesignWorkKind | '')
          setPage(0)
        }}
      >
        <option value="">Todas</option>
        {DESIGN_WORK_KINDS.map(value => (
          <option key={value} value={value}>{WORK_KIND_LABELS[value]}</option>
        ))}
      </select>
    </label>
    <CrudPage
      title="Design"
      subtitle="Identidades e trabalhos de design. A página de cada caso faz-se em Blocos. Só os publicados aparecem no site; o menu e a secção da home ficam escondidos até haver um. Publicar ou editar atualiza o site em poucos minutos. As setas mudam a ordem no site (sem pesquisa nem filtro de categoria)."
      columns={columns}
      data={rows}
      total={data?.pagination?.total ?? 0}
      page={page}
      pageSize={pageSize}
      loading={isLoading}
      searchTerm={search}
      onPageChange={setPage}
      onPageSizeChange={setPageSize}
      onSearchChange={setSearch}
      fields={[
        { key: 'title', label: 'Título (EN)', placeholder: 'Brand identity for …' },
        { key: 'title_pt', label: 'Título (PT)', placeholder: 'Identidade visual para …' },
        { key: 'slug', label: 'Slug', placeholder: 'nome-do-cliente', autoFillSlugFrom: 'title' },
        {
          key: 'kind',
          label: 'Categoria (filtro no site; define os blocos da predefinição)',
          type: 'select',
          options: DESIGN_WORK_KINDS.map(value => ({ label: WORK_KIND_LABELS[value], value }))
        },
        {
          key: 'sector',
          label: 'Sector (órbita da home)',
          type: 'select',
          options: [{ label: 'Sem sector', value: '' }, ...SECTORS.map(value => ({ label: SECTOR_LABELS[value], value }))]
        },
        { key: 'client_name', label: 'Cliente', placeholder: 'Nome do cliente' },
        { key: 'year', label: 'Ano', placeholder: '2026' },
        { key: 'category', label: 'Categoria', placeholder: 'Identidade visual' },
        {
          key: 'is_published',
          label: 'Estado',
          type: 'select',
          options: [
            { label: 'Rascunho', value: 'false' },
            { label: 'Publicado', value: 'true' }
          ]
        },
        { key: 'sort_order', label: 'Ordem', placeholder: '0' },
        { key: 'cover_url', label: 'Capa', type: 'image' },
        { key: 'summary', label: 'Resumo (EN)', type: 'textarea' },
        { key: 'summary_pt', label: 'Resumo (PT)', type: 'textarea' },
        { key: 'brief', label: 'Pedido do cliente (EN)', type: 'textarea' },
        { key: 'brief_pt', label: 'Pedido do cliente (PT)', type: 'textarea' },
        { key: 'inspiration', label: 'Inspiração (EN)', type: 'textarea' },
        { key: 'inspiration_pt', label: 'Inspiração (PT)', type: 'textarea' },
        { key: 'inspiration_images', label: 'Imagens de inspiração (um URL por linha)', type: 'textarea' },
        { key: 'logo_svg', label: 'Logo em SVG (código; desenha-se na página)', type: 'textarea', placeholder: '<svg viewBox="0 0 200 200">…</svg>' },
        { key: 'construction_notes', label: 'Construção do logo (EN)', type: 'textarea' },
        { key: 'construction_notes_pt', label: 'Construção do logo (PT)', type: 'textarea' },
        { key: 'palette', label: 'Paleta (uma cor por linha: Nome #HEX)', type: 'textarea', placeholder: 'Vinho #C22A3A' },
        { key: 'typography', label: 'Tipografia (uma por linha: Uso: Família)', type: 'textarea', placeholder: 'Títulos: Poppins' },
        { key: 'applications', label: 'Aplicações (uma por linha: URL | legenda)', type: 'textarea', placeholder: 'https://…/cartao.png | Cartão de visita' }
      ]}
      onCreate={values => vm.createDesignWork(fromDesignWorkForm(values) as any)}
      onUpdate={(id, values) => vm.updateDesignWork({ id, data: fromDesignWorkForm(values) as any })}
      onDelete={vm.deleteDesignWork}
      isCreating={vm.isCreating}
      isDeleting={vm.isDeleting}
      extraActions={(item, index) =>
        !search && !kind ? (
          <OrderButtons
            position={page * pageSize + index}
            total={data?.pagination?.total ?? 0}
            disabled={vm.isMoving}
            onMove={direction => vm.moveDesignWork({ id: item.id, direction })}
          />
        ) : null
      }
    />
    </div>
  )
}
