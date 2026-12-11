import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

type AdminModalProps = {
  open: boolean
  title: string
  description?: string
  /** Optional icon/badge shown before the title. */
  icon?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  /** When true, closing (Esc, backdrop, X, Cancel) asks before discarding. */
  dirty?: boolean
  onClose: () => void
  footer?: ReactNode
  children?: ReactNode
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

let openModals = 0

/**
 * The one dialog used across the admin (forms and confirmations).
 * role="dialog" + aria-modal, focus moves in and is trapped, Esc/backdrop
 * close it, focus returns to the opener, page scroll is locked. With unsaved
 * changes, closing asks "Descartar alterações?" first. Full-screen sheet on
 * phones.
 */
export function AdminModal({
  open,
  title,
  description,
  icon,
  size = 'md',
  dirty = false,
  onClose,
  footer,
  children
}: AdminModalProps) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const [confirmDiscard, setConfirmDiscard] = useState(false)

  const requestClose = () => {
    if (dirty && !confirmDiscard) setConfirmDiscard(true)
    else onClose()
  }
  const requestCloseRef = useRef(requestClose)
  requestCloseRef.current = requestClose

  useEffect(() => {
    if (!open) return
    setConfirmDiscard(false)
    openerRef.current = document.activeElement as HTMLElement | null
    openModals += 1
    document.body.style.overflow = 'hidden'

    const focusFirst = window.setTimeout(() => {
      const dialog = dialogRef.current
      const body = dialog?.querySelector<HTMLElement>('[data-modal-body]')
      const target = body?.querySelector<HTMLElement>(FOCUSABLE) ?? dialog?.querySelector<HTMLElement>(FOCUSABLE)
      ;(target ?? dialog)?.focus()
    }, 30)

    const onKeyDown = (event: KeyboardEvent) => {
      const dialog = dialogRef.current
      // With stacked modals only the one holding focus reacts.
      if (!dialog || (!dialog.contains(document.activeElement) && document.activeElement !== document.body)) return
      if (event.key === 'Escape') {
        event.stopPropagation()
        requestCloseRef.current()
      } else if (event.key === 'Tab' && dialog) {
        const focusable = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)]
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(focusFirst)
      document.removeEventListener('keydown', onKeyDown)
      openModals -= 1
      if (openModals === 0) document.body.style.overflow = ''
      openerRef.current?.focus?.()
    }
  }, [open])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          // Portalled to <body>, outside the panel wrapper: set the panel font here.
          className="dash-modal-overlay font-poppins"
          onMouseDown={event => {
            if (event.target === event.currentTarget) requestClose()
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`dash-modal dash-modal-${size}`}
          >
            <div className="dash-modal-header">
              <div className="flex min-w-0 items-start gap-3">
                {icon}
                <div className="min-w-0">
                  <h2 id={titleId}>{title}</h2>
                  {description && (
                    <p id={descriptionId} className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--dash-text-muted)' }}>
                      {description}
                    </p>
                  )}
                </div>
              </div>
              <button type="button" onClick={requestClose} className="dash-btn dash-btn-ghost dash-btn-icon" aria-label="Fechar">
                <X size={18} />
              </button>
            </div>

            {children && (
              <div className="dash-modal-body" data-modal-body>
                {children}
              </div>
            )}

            {confirmDiscard ? (
              <div className="dash-modal-footer dash-modal-discard" role="alert">
                <p className="mr-auto text-sm" style={{ color: 'var(--dash-text)' }}>
                  Descartar alterações? O que escreveste perde-se.
                </p>
                <button type="button" className="dash-btn dash-btn-secondary dash-btn-sm" onClick={() => setConfirmDiscard(false)}>
                  Continuar a editar
                </button>
                <button type="button" className="dash-btn dash-btn-danger dash-btn-sm" onClick={onClose}>
                  Descartar
                </button>
              </div>
            ) : (
              footer && <div className="dash-modal-footer">{footer}</div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
