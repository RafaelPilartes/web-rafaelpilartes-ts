import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

export interface LightboxImage {
  url: string
  caption?: string
}

interface LightboxProps {
  images: LightboxImage[]
  index: number | null
  onChange: (index: number | null) => void
}

/**
 * Full-screen viewer for a gallery. Esc closes, arrow keys move, focus goes
 * to the close button on open and back to the opener on close.
 */
export const Lightbox = ({ images, index, onChange }: LightboxProps) => {
  const { t } = useTranslation('design')
  const closeRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<Element | null>(null)
  const isOpen = index !== null && images.length > 0

  const move = useCallback(
    (step: number) => {
      if (index === null) return
      onChange((index + step + images.length) % images.length)
    },
    [index, images.length, onChange]
  )

  useEffect(() => {
    if (!isOpen) return
    openerRef.current = document.activeElement
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onChange(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      ;(openerRef.current as HTMLElement | null)?.focus?.()
    }
    // Only re-run when the viewer opens or closes, not on every move.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') move(1)
      if (event.key === 'ArrowLeft') move(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, move])

  if (!isOpen || index === null) return null
  const image = images[index]

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.caption || t('lightbox.label')}
      className="fixed inset-0 z-[100] flex flex-col bg-[#0A0B13]/95 backdrop-blur-sm"
      onClick={event => event.target === event.currentTarget && onChange(null)}
    >
      <div className="flex items-center justify-between px-5 py-4 font-mono text-xs text-white/60">
        <span>{`${index + 1} / ${images.length}`}</span>
        <button
          ref={closeRef}
          type="button"
          onClick={() => onChange(null)}
          aria-label={t('lightbox.close')}
          className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <figure className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4 pb-6 md:px-20" onClick={event => event.target === event.currentTarget && onChange(null)}>
        <img src={image.url} alt={image.caption ?? ''} className="max-h-full min-h-0 max-w-full object-contain" />
        {image.caption && <figcaption className="text-center text-sm text-white/70">{image.caption}</figcaption>}
      </figure>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label={t('lightbox.previous')}
            className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label={t('lightbox.next')}
            className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}
    </div>,
    document.body
  )
}
