import { ArrowDown, ArrowUp } from 'lucide-react'

interface OrderButtonsProps {
  /** Position of the row in the whole list (not just the current page). */
  position: number
  total: number
  disabled?: boolean
  onMove: (direction: 'up' | 'down') => void
}

/** Up/down arrows that change the order the site shows items in. */
export function OrderButtons({ position, total, disabled, onMove }: OrderButtonsProps) {
  const button = (direction: 'up' | 'down', blocked: boolean) => (
    <button
      type="button"
      onClick={event => {
        event.stopPropagation()
        onMove(direction)
      }}
      disabled={disabled || blocked}
      className="dash-btn dash-btn-ghost dash-btn-icon dash-btn-sm disabled:opacity-30"
      title={direction === 'up' ? 'Subir na ordem do site' : 'Descer na ordem do site'}
      aria-label={direction === 'up' ? 'Subir' : 'Descer'}
    >
      {direction === 'up' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
    </button>
  )
  return (
    <>
      {button('up', position <= 0)}
      {button('down', position >= total - 1)}
    </>
  )
}
