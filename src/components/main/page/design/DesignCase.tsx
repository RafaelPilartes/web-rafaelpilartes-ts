import { ComponentType, MouseEvent, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from 'framer-motion'
import { DesignWorkEntity } from '@/core/entities/content/DesignWorkEntity'
import { DesignWorkBlockEntity } from '@/core/entities/content/DesignWorkBlockEntity'
import { DesignBlockType } from '@/types/database/content'
import { blockString, blockText } from '@/lib/design/blocks'
import { cn } from '@/lib/tailwind-merge'
import { BandTone, BlockProps, ToneProvider } from './blocks/shared'
import { BeforeAfterBlock, BriefBlock, ClosingBlock, ConstructionBlock, CoverBlock } from './blocks/StoryBlocks'
import { ColorBlock, GraphicBlock, IconBlock, RejectedBlock, TypographyBlock, VariationsBlock } from './blocks/IdentityBlocks'
import { MockupsBlock, PostsBlock } from './blocks/GalleryBlocks'

const BLOCK_COMPONENTS: Record<DesignBlockType, ComponentType<BlockProps>> = {
  cover: CoverBlock,
  brief: BriefBlock,
  before_after: BeforeAfterBlock,
  construction: ConstructionBlock,
  rejected: RejectedBlock,
  variations: VariationsBlock,
  icon: IconBlock,
  color: ColorBlock,
  typography: TypographyBlock,
  graphic: GraphicBlock,
  mockups: MockupsBlock,
  posts: PostsBlock,
  closing: ClosingBlock
}

interface CaseSection {
  id: string
  block: DesignWorkBlockEntity
  label: string
  tone: BandTone
}

/** Explicit tone wins; otherwise the cover is dark and the bands alternate. */
const toneFor = (block: DesignWorkBlockEntity, index: number): BandTone => {
  const explicit = blockString(block.data, 'tone')
  if (explicit === 'dark' || explicit === 'light') return explicit
  return index % 2 === 0 ? 'dark' : 'light'
}

/** Id of the section currently crossing the middle of the viewport. */
const useActiveSection = (ids: string[]) => {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    ids.forEach(id => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })
    return () => observer.disconnect()
  }, [ids.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  return active
}

/** Fixed section index on the left (xl+, while the side nav is on the right), current section highlighted. */
const CaseIndex = ({ sections, active }: { sections: CaseSection[]; active: string }) => {
  const { t } = useTranslation('design')
  const reduceMotion = useReducedMotion()
  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
  }

  return (
    <nav
      aria-label={t('index')}
      className="case-index fixed top-1/2 z-30 hidden -translate-y-1/2 rounded-2xl border border-white/10 bg-[rgb(20_21_31/0.94)] px-4 py-5 backdrop-blur-md xl:block"
    >
      <ol className="flex flex-col gap-1">
        {sections.map((section, index) => {
          const current = section.id === active
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                onClick={event => go(event, section.id)}
                aria-current={current ? 'location' : undefined}
                className={cn(
                  'flex items-center gap-3 py-1 font-mono text-[11px] transition-colors',
                  current ? 'text-white' : 'text-white/45 hover:text-white/80'
                )}
              >
                <span aria-hidden className={cn('h-px transition-all duration-300', current ? 'w-5 bg-accent' : 'w-2.5 bg-white/30')} />
                <span className="w-4 text-white/30">{String(index + 1).padStart(2, '0')}</span>
                <span className="max-w-[8.5rem] truncate">{section.label}</span>
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/**
 * Design case made of blocks: full-width bands alternating dark and light,
 * content kept clear of the side nav (.container) and of the section index.
 */
export const DesignCase = ({ work, blocks }: { work: DesignWorkEntity; blocks: DesignWorkBlockEntity[] }) => {
  const { t, i18n } = useTranslation('design')
  const isPt = !!i18n.language?.startsWith('pt')

  const sections: CaseSection[] = blocks.map((block, index) => ({
    id: `${block.type.replace('_', '-')}-${index + 1}`,
    block,
    label: blockText(block.data, 'label', isPt) || t(`blocks.${block.type}`),
    tone: toneFor(block, index)
  }))
  const active = useActiveSection(sections.map(section => section.id))

  return (
    <div className="relative">
      <CaseIndex sections={sections} active={active} />
      {sections.map(({ id, block, label, tone }) => {
        const Block = BLOCK_COMPONENTS[block.type]
        return (
          <section
            key={block.id}
            id={id}
            aria-label={label}
            className={cn('case-band scroll-mt-0', tone === 'light' ? 'case-light' : 'case-dark', block.type === 'cover' && 'pt-16')}
          >
            <div className={cn('container py-20 lg:py-28', block.type === 'cover' && 'lg:pb-16')}>
              <div className="case-content">
                <ToneProvider value={tone}>
                  <Block block={block} work={work} isPt={isPt} label={label} tone={tone} />
                </ToneProvider>
              </div>
            </div>
          </section>
        )
      })}
    </div>
  )
}
