import { AlertTriangle } from 'lucide-react'
import { AdminModal } from './AdminModal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'danger' | 'warning'
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Confirmation built on the shared AdminModal (same look, focus and Esc). */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel
}: ConfirmDialogProps) {
  const tone = variant === 'danger'
    ? { background: 'var(--dash-danger-soft)', color: 'var(--dash-danger)' }
    : { background: 'var(--dash-warning-soft)', color: 'var(--dash-warning)' }

  return (
    <AdminModal
      open={open}
      size="sm"
      title={title}
      description={message}
      onClose={loading ? () => undefined : onCancel}
      icon={
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={tone}>
          <AlertTriangle size={18} aria-hidden />
        </span>
      }
      footer={
        <>
          <button type="button" onClick={onCancel} className="dash-btn dash-btn-secondary dash-btn-sm" disabled={loading}>
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`dash-btn dash-btn-sm ${variant === 'danger' ? 'dash-btn-danger' : 'dash-btn-primary'}`}
            disabled={loading}
          >
            {loading ? 'A processar…' : confirmLabel}
          </button>
        </>
      }
    />
  )
}
