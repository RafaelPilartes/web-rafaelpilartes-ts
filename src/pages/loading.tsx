import { useTranslation } from 'react-i18next'
import { BrandLogo } from '@/components/common/BrandLogo'

function Loading() {
  const { t } = useTranslation('common')
  return (
    <div
      id="load"
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4"
    >
      <BrandLogo
        variant="mark"
        height={56}
        alt=""
        className="motion-safe:animate-pulse"
      />
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-cream/60">
        {t('loading')}
      </span>
    </div>
  )
}

export default Loading
