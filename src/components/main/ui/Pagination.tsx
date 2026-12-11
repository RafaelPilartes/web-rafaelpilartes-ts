import { useTranslation } from 'react-i18next'
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2'

interface PaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
  disabled?: boolean
}

/** Numbered pagination with previous/next, same look as the blog and works lists. */
export function Pagination({ page, totalPages, onChange, disabled }: PaginationProps) {
  const { t } = useTranslation('common')
  if (totalPages <= 1) return null
  const arrow =
    'p-2.5 rounded-lg border border-gray-700 text-gray-400 hover:border-accent hover:text-accent-text transition-all disabled:opacity-30 disabled:cursor-not-allowed'

  return (
    <nav aria-label={t('pagination.label', 'Paginação')} className="mt-12 flex items-center justify-center gap-4">
      <button type="button" aria-label={t('pagination.previous', 'Página anterior')} onClick={() => onChange(Math.max(1, page - 1))} disabled={page === 1 || disabled} className={arrow}>
        <HiChevronLeft size={20} />
      </button>
      <div className="flex items-center gap-2">
        {Array.from({ length: totalPages }, (_, index) => index + 1).map(number => (
          <button
            key={number}
            type="button"
            aria-current={number === page ? 'page' : undefined}
            onClick={() => onChange(number)}
            disabled={disabled}
            className={`h-10 w-10 rounded-lg text-sm font-medium transition-all duration-300 ${
              number === page ? 'bg-accent text-white shadow-lg shadow-accent/25' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            {number}
          </button>
        ))}
      </div>
      <button type="button" aria-label={t('pagination.next', 'Página seguinte')} onClick={() => onChange(Math.min(totalPages, page + 1))} disabled={page === totalPages || disabled} className={arrow}>
        <HiChevronRight size={20} />
      </button>
    </nav>
  )
}
