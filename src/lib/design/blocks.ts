import { DesignBlockData, DesignBlockType, DesignWorkKind, Sector } from '@/types/database/content'

/**
 * Catalogue of design case blocks: the fields the admin edits for each type
 * and the preset of blocks each kind of work starts with.
 *
 * Text fields marked `localized` are stored twice in `data`: `key` (EN) and
 * `key_pt` (PT). Images, hex values, SVG and font files are shared.
 */
export type BlockFieldKind = 'text' | 'textarea' | 'image' | 'svg' | 'font' | 'hex' | 'list'

export interface BlockField {
  key: string
  label: string
  kind: BlockFieldKind
  localized?: boolean
  placeholder?: string
  help?: string
  /** For `list`: the fields of each item. */
  itemFields?: BlockField[]
}

export interface BlockDefinition {
  type: DesignBlockType
  /** Admin label (PT; the admin is in Portuguese). Public labels live in locales/design.json. */
  label: string
  fields: BlockField[]
}

const common: BlockField[] = [
  { key: 'label', label: 'Nome no índice (opcional)', kind: 'text', localized: true },
  { key: 'tone', label: 'Faixa: auto, dark ou light', kind: 'text', placeholder: 'auto' }
]

const imageList = (captionLabel = 'Legenda'): BlockField => ({
  key: 'images',
  label: 'Imagens',
  kind: 'list',
  itemFields: [
    { key: 'url', label: 'Imagem', kind: 'image' },
    { key: 'caption', label: captionLabel, kind: 'text', localized: true }
  ]
})

export const BLOCK_DEFINITIONS: BlockDefinition[] = [
  {
    type: 'cover',
    label: 'Capa',
    fields: [
      { key: 'eyebrow', label: 'Etiqueta', kind: 'text', localized: true, placeholder: 'Identidade visual' },
      { key: 'title', label: 'Título (vazio = título do trabalho)', kind: 'text', localized: true },
      { key: 'lead', label: 'Frase de abertura', kind: 'textarea', localized: true },
      { key: 'logo_svg', label: 'Logo (SVG, forma-se ao abrir)', kind: 'svg' },
      { key: 'logo_image', label: 'Ou o logo em imagem (PNG sem fundo)', kind: 'image' },
      { key: 'background', label: 'Cor de fundo do painel (cor da marca)', kind: 'hex' },
      { key: 'graphic_svg', label: 'Elemento gráfico de fundo (SVG)', kind: 'svg' },
      { key: 'image', label: 'Ou uma imagem para o painel', kind: 'image' },
      { key: 'application', label: 'Aplicação ao lado do logo (ex.: cartão, ícone)', kind: 'image' },
      { key: 'application_alt', label: 'Descrição da aplicação', kind: 'text', localized: true },
      { key: 'image_alt', label: 'Descrição da imagem', kind: 'text', localized: true }
    ]
  },
  {
    type: 'brief',
    label: 'Pedido e desafio',
    fields: [
      { key: 'brief', label: 'O pedido', kind: 'textarea', localized: true },
      { key: 'challenge', label: 'O desafio', kind: 'textarea', localized: true },
      { key: 'deliverables', label: 'Entregas (uma por linha)', kind: 'textarea', localized: true }
    ]
  },
  {
    type: 'before_after',
    label: 'Antes / depois',
    fields: [
      { key: 'before', label: 'Antes (imagem ou SVG carregado)', kind: 'image' },
      { key: 'after', label: 'Depois', kind: 'image' },
      { key: 'before_label', label: 'Rótulo do antes', kind: 'text', localized: true, placeholder: 'Antes' },
      { key: 'after_label', label: 'Rótulo do depois', kind: 'text', localized: true, placeholder: 'Depois' },
      { key: 'background', label: 'Fundo das imagens (hex)', kind: 'hex', placeholder: '#FFFFFF' },
      { key: 'caption', label: 'Legenda', kind: 'textarea', localized: true }
    ]
  },
  {
    type: 'construction',
    label: 'Construção do logo',
    fields: [
      {
        key: 'svg',
        label: 'Logo em SVG',
        kind: 'svg',
        help: 'Linhas de construção: põe-nas num <g data-guide>. A grelha é gerada a partir do viewBox.'
      },
      { key: 'notes', label: 'Notas da construção', kind: 'textarea', localized: true }
    ]
  },
  {
    type: 'rejected',
    label: 'Rotas rejeitadas',
    fields: [
      { key: 'intro', label: 'Introdução', kind: 'textarea', localized: true },
      {
        key: 'items',
        label: 'Rotas',
        kind: 'list',
        itemFields: [
          { key: 'image', label: 'Imagem', kind: 'image' },
          { key: 'name', label: 'Nome', kind: 'text', localized: true },
          { key: 'reason', label: 'Porque não', kind: 'textarea', localized: true }
        ]
      }
    ]
  },
  {
    type: 'variations',
    label: 'Variações do logo',
    fields: [
      { key: 'intro', label: 'Introdução', kind: 'textarea', localized: true },
      {
        key: 'items',
        label: 'Variações',
        kind: 'list',
        itemFields: [
          { key: 'image', label: 'Imagem', kind: 'image' },
          { key: 'label', label: 'Nome', kind: 'text', localized: true },
          { key: 'background', label: 'Fundo (hex)', kind: 'hex' }
        ]
      }
    ]
  },
  {
    type: 'icon',
    label: 'Ícone e tamanhos mínimos',
    fields: [
      { key: 'image', label: 'Ícone', kind: 'image' },
      { key: 'sizes', label: 'Tamanhos a mostrar (px, separados por vírgulas)', kind: 'text', placeholder: '16, 24, 32, 48, 64, 128' },
      { key: 'min_size', label: 'Tamanho mínimo (px)', kind: 'text', placeholder: '16' },
      { key: 'background', label: 'Fundo (hex)', kind: 'hex' },
      { key: 'note', label: 'Nota', kind: 'textarea', localized: true }
    ]
  },
  {
    type: 'color',
    label: 'Cor',
    fields: [
      { key: 'intro', label: 'Introdução', kind: 'textarea', localized: true },
      {
        key: 'colors',
        label: 'Cores',
        kind: 'list',
        itemFields: [
          { key: 'hex', label: 'Hex', kind: 'hex' },
          { key: 'name', label: 'Nome', kind: 'text', localized: true },
          { key: 'role', label: 'Papel', kind: 'text', localized: true }
        ]
      }
    ]
  },
  {
    type: 'typography',
    label: 'Tipografia',
    fields: [
      { key: 'intro', label: 'Introdução', kind: 'textarea', localized: true },
      {
        key: 'faces',
        label: 'Fontes',
        kind: 'list',
        itemFields: [
          { key: 'family', label: 'Família', kind: 'text' },
          { key: 'font_url', label: 'Ficheiro da fonte (woff2; vazio se o site já a carrega)', kind: 'font' },
          { key: 'style', label: 'Estilo (normal ou italic)', kind: 'text', placeholder: 'normal' },
          { key: 'weights', label: 'Pesos (separados por vírgulas)', kind: 'text', placeholder: '400, 700' },
          { key: 'role', label: 'Papel', kind: 'text', localized: true },
          { key: 'sample', label: 'Amostra', kind: 'text', localized: true }
        ]
      }
    ]
  },
  {
    type: 'graphic',
    label: 'Elemento gráfico',
    fields: [
      { key: 'title', label: 'Nome do elemento', kind: 'text', localized: true },
      { key: 'text', label: 'Explicação', kind: 'textarea', localized: true },
      { key: 'svg', label: 'Elemento em SVG (desenhado pelo site)', kind: 'svg' },
      { key: 'image', label: 'Ou uma imagem', kind: 'image' }
    ]
  },
  {
    type: 'mockups',
    label: 'Mockups',
    fields: [{ key: 'intro', label: 'Introdução', kind: 'textarea', localized: true }, imageList()]
  },
  {
    type: 'posts',
    label: 'Posts',
    fields: [{ key: 'intro', label: 'Introdução', kind: 'textarea', localized: true }, imageList()]
  },
  {
    type: 'closing',
    label: 'Fecho',
    fields: [
      { key: 'result', label: 'Resultado', kind: 'textarea', localized: true },
      { key: 'quote', label: 'Citação', kind: 'textarea', localized: true },
      { key: 'quote_author', label: 'Autor da citação', kind: 'text' },
      { key: 'next_slug', label: 'Próximo trabalho (slug; vazio = o seguinte publicado)', kind: 'text' }
    ]
  }
].map(definition => ({ ...definition, fields: [...definition.fields, ...common] })) as BlockDefinition[]

export const blockDefinition = (type: DesignBlockType) =>
  BLOCK_DEFINITIONS.find(definition => definition.type === type) as BlockDefinition

/** Admin labels for sectors (PT). Public labels live in locales/home.json (`sectors.names`). */
export const SECTOR_LABELS: Record<Sector, string> = {
  recruitment: 'Recrutamento', mobility: 'Mobilidade', security: 'Segurança e fraude', education: 'Educação',
  health: 'Saúde', commerce: 'Comércio e e-commerce', media: 'Notícias e media', tourism: 'Turismo',
  events: 'Eventos', food: 'Alimentação', community: 'Comunidade e fé', accessibility: 'Acessibilidade'
}

/** Admin labels (PT). Public labels live in locales/design.json (`kinds`). */
export const WORK_KIND_LABELS: Record<DesignWorkKind, string> = {
  identity: 'Identidade do zero',
  logo: 'Só logo',
  logo_redraw: 'Logo redesenhado em SVG',
  rebrand: 'Ajustes / rebrand',
  social: 'Redes sociais e materiais'
}

/** Blocks each kind of work starts with, plus the ones offered as optional. */
export const BLOCK_PRESETS: Record<DesignWorkKind, { blocks: DesignBlockType[]; optional: DesignBlockType[] }> = {
  identity: {
    blocks: BLOCK_DEFINITIONS.map(definition => definition.type),
    optional: []
  },
  logo: {
    blocks: ['cover', 'brief', 'before_after', 'construction', 'rejected', 'variations', 'icon', 'color'],
    optional: ['typography', 'graphic', 'mockups', 'closing']
  },
  logo_redraw: {
    blocks: ['cover', 'brief', 'before_after', 'construction', 'variations', 'color', 'closing'],
    optional: ['icon', 'typography', 'mockups']
  },
  rebrand: {
    blocks: ['cover', 'brief', 'before_after', 'variations', 'color', 'typography', 'closing'],
    optional: ['icon', 'mockups', 'posts']
  },
  social: {
    blocks: ['cover', 'brief', 'posts', 'mockups', 'closing'],
    optional: ['before_after', 'color', 'typography']
  }
}

// ---------- reading block data ----------

/** Localized text from block data: `key_pt` when the site is in PT and it is filled, else `key`. */
export const blockText = (data: DesignBlockData | undefined, key: string, isPt: boolean): string => {
  const en = typeof data?.[key] === 'string' ? (data[key] as string) : ''
  const pt = typeof data?.[`${key}_pt`] === 'string' ? (data[`${key}_pt`] as string) : ''
  return (isPt && pt.trim() ? pt : en).trim()
}

export const blockString = (data: DesignBlockData | undefined, key: string): string =>
  typeof data?.[key] === 'string' ? (data[key] as string).trim() : ''

export const blockList = (data: DesignBlockData | undefined, key: string): DesignBlockData[] =>
  Array.isArray(data?.[key]) ? (data[key] as DesignBlockData[]).filter(item => item && typeof item === 'object') : []

/** "16, 24, 32" -> [16, 24, 32] */
export const numberList = (value: string): number[] =>
  value
    .split(/[,\s]+/)
    .map(part => Number.parseInt(part, 10))
    .filter(number => Number.isFinite(number) && number > 0)

export const isHex = (value: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)

/** Relative luminance (WCAG) of a hex colour, used to pick readable text on a swatch. */
export const luminance = (hex: string): number => {
  const full = hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex
  const channels = [1, 3, 5].map(index => Number.parseInt(full.slice(index, index + 2), 16) / 255)
  const [r, g, b] = channels.map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const hexToRgb = (hex: string): string => {
  const full = hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex
  return [1, 3, 5].map(index => Number.parseInt(full.slice(index, index + 2), 16)).join(' ')
}
