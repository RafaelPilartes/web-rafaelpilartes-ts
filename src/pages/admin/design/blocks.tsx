import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowUp, ChevronDown, ExternalLink, Plus, Trash2 } from 'lucide-react'
import { useDesignWorkById } from '@/viewModels/design-work.viewmodel'
import { useDesignWorkBlockEditor, useDesignWorkBlocks } from '@/viewModels/design-work-block.viewmodel'
import { DesignWorkBlockEntity } from '@/core/entities/content/DesignWorkBlockEntity'
import { BLOCK_DEFINITIONS, BLOCK_PRESETS, WORK_KIND_LABELS, blockDefinition } from '@/lib/design/blocks'
import { BlockFieldEditor } from '@/components/admin/design/BlockFieldEditor'
import { ConfirmDialog } from '@/components/admin/ui/ConfirmDialog'
import { DesignBlockData, DesignBlockType } from '@/types/database/content'

/** One block: header with order/delete controls, and its fields when expanded. */
const BlockCard = ({
  block,
  index,
  total,
  onMove,
  onDelete,
  onSave,
  saving
}: {
  block: DesignWorkBlockEntity
  index: number
  total: number
  onMove: (step: number) => void
  onDelete: () => void
  onSave: (data: DesignBlockData) => Promise<unknown>
  saving: boolean
}) => {
  const definition = blockDefinition(block.type)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DesignBlockData>(block.data)
  const dirty = JSON.stringify(draft) !== JSON.stringify(block.data)
  useEffect(() => setDraft(block.data), [block.data])

  return (
    <li className="dash-card-static rounded-2xl" style={{ border: '1px solid var(--dash-border)' }}>
      <div className="flex items-center gap-3 p-4">
        <span className="dash-mono w-6 text-xs" style={{ color: 'var(--dash-text-faint)' }}>{String(index + 1).padStart(2, '0')}</span>
        <button type="button" className="flex flex-1 items-center gap-2 text-left" onClick={() => setOpen(value => !value)} aria-expanded={open}>
          <span className="text-sm font-medium" style={{ color: 'var(--dash-text)' }}>{definition?.label ?? block.type}</span>
          {dirty && <span className="dash-badge dash-badge-warning">por guardar</span>}
          <ChevronDown size={16} className={`ml-auto transition-transform ${open ? 'rotate-180' : ''}`} style={{ color: 'var(--dash-text-muted)' }} />
        </button>
        <button type="button" className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm" aria-label="Subir bloco" disabled={index === 0} onClick={() => onMove(-1)}><ArrowUp size={14} /></button>
        <button type="button" className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm" aria-label="Descer bloco" disabled={index === total - 1} onClick={() => onMove(1)}><ArrowDown size={14} /></button>
        <button type="button" className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm" aria-label="Apagar bloco" onClick={onDelete}><Trash2 size={14} /></button>
      </div>
      {open && definition && (
        <div className="flex flex-col gap-4 border-t p-4" style={{ borderColor: 'var(--dash-border)' }}>
          {definition.fields.map(field => (
            <BlockFieldEditor key={field.key} field={field} data={draft} onChange={(key, value) => setDraft(current => ({ ...current, [key]: value }))} />
          ))}
          <div className="flex justify-end gap-2">
            <button type="button" className="dash-btn dash-btn-ghost" disabled={!dirty} onClick={() => setDraft(block.data)}>Descartar</button>
            <button type="button" className="dash-btn dash-btn-primary" disabled={!dirty || saving} onClick={() => onSave(draft)}>Guardar bloco</button>
          </div>
        </div>
      )}
    </li>
  )
}

/**
 * Block editor for one design case: apply the preset for the work's kind,
 * add single blocks, reorder, edit and delete them. Changes to a published
 * case rebuild the site automatically (site-redeploy).
 */
export default function DesignWorkBlocksPage() {
  const { workId = '' } = useParams()
  const { data: work } = useDesignWorkById(workId)
  const { data: blocks = [], isLoading } = useDesignWorkBlocks(workId)
  const editor = useDesignWorkBlockEditor(workId)
  const [toAdd, setToAdd] = useState<DesignBlockType>('cover')
  const [pendingDelete, setPendingDelete] = useState<DesignWorkBlockEntity | null>(null)

  const preset = BLOCK_PRESETS[work?.kind ?? 'identity']
  const present = new Set(blocks.map(block => block.type))
  const missingFromPreset = preset.blocks.filter(type => !present.has(type))

  const move = (index: number, step: number) => {
    const ids = blocks.map(block => block.id)
    const target = index + step
    if (target < 0 || target >= ids.length) return
    ;[ids[index], ids[target]] = [ids[target], ids[index]]
    editor.reorderBlocks(ids)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="dash-page-header flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/admin/design" className="dash-link-accent mb-2 inline-flex items-center gap-1 text-sm"><ArrowLeft size={14} /> Design</Link>
          <h1 className="dash-page-title">{work ? `Blocos · ${work.title_pt || work.title}` : 'Blocos'}</h1>
          <p className="dash-page-subtitle">
            Tipo de trabalho: <strong>{WORK_KIND_LABELS[work?.kind ?? 'identity']}</strong> (muda-se na ficha do trabalho). Texto em EN e PT; imagens, cores e SVG são partilhados.
          </p>
        </div>
        {work?.is_published && (
          <a href={`/design/${work.slug}`} target="_blank" rel="noreferrer" className="dash-btn dash-btn-secondary">
            <ExternalLink size={14} /> Ver no site
          </a>
        )}
      </div>

      <div className="dash-card-static flex flex-wrap items-center gap-3 rounded-2xl p-4" style={{ border: '1px solid var(--dash-border)' }}>
        {missingFromPreset.length > 0 && (
          <button
            type="button"
            className="dash-btn dash-btn-primary"
            disabled={editor.isAdding}
            onClick={() => editor.addBlocks({ types: missingFromPreset, startAt: blocks.length })}
          >
            <Plus size={14} /> {blocks.length === 0 ? `Aplicar predefinição (${missingFromPreset.length} blocos)` : `Juntar os ${missingFromPreset.length} em falta da predefinição`}
          </button>
        )}
        <select className="dash-input w-auto" value={toAdd} onChange={event => setToAdd(event.target.value as DesignBlockType)} aria-label="Tipo de bloco">
          {BLOCK_DEFINITIONS.map(definition => (
            <option key={definition.type} value={definition.type}>
              {definition.label}{preset.optional.includes(definition.type) ? ' (opcional)' : ''}
            </option>
          ))}
        </select>
        <button type="button" className="dash-btn dash-btn-secondary" disabled={editor.isAdding} onClick={() => editor.addBlocks({ types: [toAdd], startAt: blocks.length })}>
          <Plus size={14} /> Adicionar bloco
        </button>
      </div>

      {isLoading ? (
        <div className="dash-skeleton h-40 rounded-2xl" />
      ) : blocks.length === 0 ? (
        <p className="dash-empty">Ainda não há blocos. Aplica a predefinição ou adiciona um bloco.</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {blocks.map((block, index) => (
            <BlockCard
              key={block.id}
              block={block}
              index={index}
              total={blocks.length}
              onMove={step => move(index, step)}
              onDelete={() => setPendingDelete(block)}
              onSave={data => editor.saveBlock({ id: block.id, data })}
              saving={editor.isSaving}
            />
          ))}
        </ol>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Apagar bloco"
        message={`Apagar o bloco "${pendingDelete ? blockDefinition(pendingDelete.type)?.label : ''}"? Não dá para desfazer.`}
        onConfirm={async () => {
          if (pendingDelete) await editor.deleteBlock(pendingDelete.id)
          setPendingDelete(null)
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
