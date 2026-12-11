import { ReactNode, createContext, useContext } from 'react'
import { DesignWorkEntity } from '@/core/entities/content/DesignWorkEntity'
import { DesignWorkBlockEntity } from '@/core/entities/content/DesignWorkBlockEntity'
import { cn } from '@/lib/tailwind-merge'

export type BandTone = 'dark' | 'light'

export interface BlockProps {
  block: DesignWorkBlockEntity
  work: DesignWorkEntity
  isPt: boolean
  label: string
  tone: BandTone
}

const ToneContext = createContext<BandTone>('dark')
export const ToneProvider = ToneContext.Provider
export const useTone = () => useContext(ToneContext)

/** The mono "../label" every block opens with, plus an optional heading. */
export const BlockHeading = ({ label, title, className }: { label: string; title?: string; className?: string }) => (
  <header className={cn('mb-10 flex max-w-3xl flex-col gap-3 lg:mb-14', className)}>
    <span className="case-accent font-mono text-sm">{`../${label}`}</span>
    {title && <h2 className="case-fg text-[clamp(1.75rem,3.2vw,2.75rem)] font-semibold leading-tight tracking-tight">{title}</h2>}
  </header>
)

/** Paragraphs split on blank lines. */
export const Prose = ({ text, className }: { text: string; className?: string }) =>
  text ? (
    <div className={cn('flex max-w-2xl flex-col gap-4', className)}>
      {text.split(/\n{2,}/).map((paragraph, index) => (
        <p key={index} className="case-muted !leading-relaxed">
          {paragraph}
        </p>
      ))}
    </div>
  ) : null

export const Caption = ({ children }: { children: ReactNode }) => (
  <figcaption className="case-faint mt-3 text-sm">{children}</figcaption>
)
