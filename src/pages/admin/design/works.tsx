import { useListUrlState } from '@/lib/hooks/useListUrlState'
import { useDesignWorkViewModel } from '@/viewModels/design-work.viewmodel'
import { CrudPage } from '@/components/admin/ui/CrudPage'
import { Column } from '@/components/admin/ui/DataTable'
import { DesignWorkFormRow, fromDesignWorkForm, toDesignWorkFormRow } from '@/lib/design/designWorkForm'

const PAGE_SIZE = 10

export default function DesignWorksPage() {
  const vm = useDesignWorkViewModel()
  const { page, pageSize, search, setPage, setPageSize, setSearch } = useListUrlState(PAGE_SIZE)
  const { data, isLoading } = vm.getAllDesignWorks(pageSize, page * pageSize, search || undefined)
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
    <CrudPage
      title="Design"
      subtitle="Identidades e trabalhos de design. Só os publicados aparecem no site; o menu e a secção da home ficam escondidos até haver um."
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
    />
  )
}
