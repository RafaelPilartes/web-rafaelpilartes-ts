import { ChangeEvent, useRef } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react'
import { ImageUploader } from '@/components/admin/ui/ImageUploader'
import { useStorageViewModel } from '@/viewModels/storage.viewmodel'
import { BlockField } from '@/lib/design/blocks'
import { sanitizeSvg } from '@/lib/design/sanitizeSvg'
import { DesignBlockData } from '@/types/database/content'

type Data = DesignBlockData
type OnChange = (key: string, value: unknown) => void

const str = (value: unknown) => (typeof value === 'string' ? value : '')

const TextInput = ({ value, onChange, multiline, placeholder, lang }: { value: string; onChange: (value: string) => void; multiline?: boolean; placeholder?: string; lang?: string }) =>
  multiline ? (
    <textarea className="dash-input min-h-[96px]" lang={lang} value={value} placeholder={placeholder} onChange={event => onChange(event.target.value)} />
  ) : (
    <input className="dash-input" lang={lang} value={value} placeholder={placeholder} onChange={event => onChange(event.target.value)} />
  )

/** Upload button for files the image uploader does not take (fonts, raw SVG). */
const FileButton = ({ accept, label, onFile }: { accept: string; label: string; onFile: (file: File) => void }) => {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          const file = event.target.files?.[0]
          if (file) onFile(file)
          event.target.value = ''
        }}
      />
      <button type="button" className="dash-btn dash-btn-secondary dash-btn-sm" onClick={() => input.current?.click()}>
        <Upload size={14} /> {label}
      </button>
    </>
  )
}

const SvgField = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
  const preview = value ? sanitizeSvg(value) : null
  return (
    <div className="flex flex-col gap-2">
      <textarea className="dash-input dash-mono min-h-[120px] text-xs" value={value} placeholder='<svg viewBox="0 0 200 100">…</svg>' onChange={event => onChange(event.target.value)} />
      <div className="flex flex-wrap items-center gap-3">
        <FileButton accept=".svg,image/svg+xml" label="Carregar SVG" onFile={file => file.text().then(onChange)} />
        {value && !preview && <span className="dash-error-text">SVG inválido</span>}
      </div>
      {preview && (
        <div className="h-24 w-full rounded-lg p-3 [&_svg]:h-full [&_svg]:w-full" style={{ background: 'var(--dash-surface-hover)', color: 'var(--dash-text)' }} dangerouslySetInnerHTML={{ __html: preview }} />
      )}
    </div>
  )
}

const FontField = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
  const { uploadFile, loading } = useStorageViewModel()
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input className="dash-input flex-1" value={value} placeholder="https://…/fonte.woff2" onChange={event => onChange(event.target.value)} />
      <FileButton
        accept=".woff2,.woff,.ttf,.otf,font/*"
        label={loading ? 'A carregar…' : 'Carregar fonte'}
        onFile={async file => {
          const result = await uploadFile(file, 'images', 'design/fonts/')
          if (result) onChange(result.url)
        }}
      />
    </div>
  )
}

const ImageField = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
  <div className="flex flex-col gap-2">
    <ImageUploader value={value} onChange={onChange} path="design/" />
    <input className="dash-input text-xs" value={value} placeholder="ou cola um URL" onChange={event => onChange(event.target.value)} />
  </div>
)

const HexField = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
  <div className="flex items-center gap-2">
    <input type="color" className="dash-color-input" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'} onChange={event => onChange(event.target.value.toUpperCase())} aria-label="Escolher cor" />
    <input className="dash-input dash-mono" value={value} placeholder="#C22A3A" onChange={event => onChange(event.target.value)} />
  </div>
)

const ListField = ({ field, value, onChange }: { field: BlockField; value: Data[]; onChange: (value: Data[]) => void }) => {
  const update = (index: number, key: string, itemValue: unknown) => onChange(value.map((item, i) => (i === index ? { ...item, [key]: itemValue } : item)))
  const move = (index: number, step: number) => {
    const next = [...value]
    const target = index + step
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }
  return (
    <div className="flex flex-col gap-3">
      {value.map((item, index) => (
        <div key={index} className="dash-card-static flex flex-col gap-3 rounded-xl p-4" style={{ border: '1px solid var(--dash-border)' }}>
          <div className="flex items-center justify-between">
            <span className="dash-mono text-xs" style={{ color: 'var(--dash-text-muted)' }}>{`#${index + 1}`}</span>
            <div className="flex gap-1">
              <button type="button" className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm" aria-label="Subir" onClick={() => move(index, -1)}><ArrowUp size={14} /></button>
              <button type="button" className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm" aria-label="Descer" onClick={() => move(index, 1)}><ArrowDown size={14} /></button>
              <button type="button" className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm" aria-label="Remover" onClick={() => onChange(value.filter((_, i) => i !== index))}><Trash2 size={14} /></button>
            </div>
          </div>
          {(field.itemFields ?? []).map(itemField => (
            <BlockFieldEditor key={itemField.key} field={itemField} data={item} onChange={(key, itemValue) => update(index, key, itemValue)} />
          ))}
        </div>
      ))}
      <button type="button" className="dash-btn dash-btn-secondary dash-btn-sm w-fit" onClick={() => onChange([...value, {}])}>
        <Plus size={14} /> Adicionar
      </button>
    </div>
  )
}

/** One field of a block (or of a list item). Localized fields show EN and PT side by side. */
export function BlockFieldEditor({ field, data, onChange }: { field: BlockField; data: Data; onChange: OnChange }) {
  const label = (
    <span className="dash-label">
      {field.label}
      {field.help && <span className="dash-hint ml-2 font-normal">{field.help}</span>}
    </span>
  )

  if (field.kind === 'list') {
    return (
      <div className="dash-form-group">
        {label}
        <ListField field={field} value={Array.isArray(data[field.key]) ? (data[field.key] as Data[]) : []} onChange={value => onChange(field.key, value)} />
      </div>
    )
  }

  if (field.localized) {
    const multiline = field.kind === 'textarea'
    return (
      <div className="dash-form-group">
        {label}
        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="dash-mono text-[10px]" style={{ color: 'var(--dash-text-faint)' }}>EN</span>
            <TextInput lang="en" multiline={multiline} placeholder={field.placeholder} value={str(data[field.key])} onChange={value => onChange(field.key, value)} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="dash-mono text-[10px]" style={{ color: 'var(--dash-text-faint)' }}>PT</span>
            <TextInput lang="pt" multiline={multiline} placeholder={field.placeholder} value={str(data[`${field.key}_pt`])} onChange={value => onChange(`${field.key}_pt`, value)} />
          </label>
        </div>
      </div>
    )
  }

  const value = str(data[field.key])
  const set = (next: string) => onChange(field.key, next)
  const editors: Record<string, JSX.Element> = {
    text: <TextInput value={value} placeholder={field.placeholder} onChange={set} />,
    textarea: <TextInput multiline value={value} placeholder={field.placeholder} onChange={set} />,
    image: <ImageField value={value} onChange={set} />,
    svg: <SvgField value={value} onChange={set} />,
    font: <FontField value={value} onChange={set} />,
    hex: <HexField value={value} onChange={set} />
  }

  return (
    <div className="dash-form-group">
      {label}
      {editors[field.kind]}
    </div>
  )
}
