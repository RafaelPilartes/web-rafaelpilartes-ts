import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, Copy, Check } from 'lucide-react'
import { PROFILE_PHOTOS } from '@/config/site'
import { BrandLogo } from '@/components/common/BrandLogo'

const LOGO_DOWNLOADS = [
  { labelKey: 'logoOnDark', surface: 'dark', svg: '/brand/logo/rafael-pilartes-logo-on-dark.svg', png: '/brand/logo/png/rafael-pilartes-logo-on-dark.png' },
  { labelKey: 'logoOnLight', surface: 'light', svg: '/brand/logo/rafael-pilartes-logo-on-light.svg', png: '/brand/logo/png/rafael-pilartes-logo-on-light.png' },
  { labelKey: 'logoIcon', surface: 'dark', svg: '/brand/logo/rafael-icon-red.svg', png: '/brand/logo/png/rafael-icon-red.png' }
] as const

const downloadLink =
  'inline-flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-1.5 font-mono text-xs text-cream/80 transition-colors hover:border-accent/50 hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-text'

function BioCard({ label, text }: { label: string; text: string }) {
  const { t } = useTranslation('media')
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.06] bg-surface p-6">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent-text">{label}</span>
        <button type="button" onClick={copy} className={downloadLink}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? t('copied') : t('copy')}
        </button>
      </div>
      <p className="leading-relaxed text-cream/80">{text}</p>
    </div>
  )
}

export default function Media() {
  const { t, i18n } = useTranslation('media')
  const isPt = i18n.language?.startsWith('pt')

  return (
    <main className="container flex flex-col gap-20 pb-24 pt-36">
      <header className="flex max-w-2xl flex-col gap-4">
        <span className="font-mono text-sm text-accent-text">{t('kicker')}</span>
        <h1 className="h2 text-cream">{t('title')}</h1>
        <p>{t('intro')}</p>
      </header>

      <section aria-labelledby="media-bio" className="flex flex-col gap-6">
        <h2 id="media-bio" className="text-2xl font-semibold text-cream">{t('bioTitle')}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <BioCard label={t('bioPtLabel')} text={t('bioPt')} />
          <BioCard label={t('bioEnLabel')} text={t('bioEn')} />
        </div>
      </section>

      <section aria-labelledby="media-photos" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="media-photos" className="text-2xl font-semibold text-cream">{t('photosTitle')}</h2>
          <span className="font-mono text-xs text-cream/60">{t('credit')}</span>
        </div>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {PROFILE_PHOTOS.map((photo, i) => {
            const alt = isPt ? photo.altPt : photo.altEn
            const fileName = photo.src.split('/').pop()
            return (
              <li key={photo.src}>
                <figure className="flex h-full flex-col gap-3">
                  <img
                    src={photo.srcSmall}
                    srcSet={`${photo.srcSmall} 560w, ${photo.src} 1120w`}
                    sizes="(min-width: 768px) 33vw, 50vw"
                    width={photo.width}
                    height={photo.height}
                    alt={alt}
                    loading={i < 3 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="aspect-[4/5] w-full rounded-xl bg-surface object-cover"
                  />
                  <figcaption className="flex flex-1 flex-col justify-between gap-2 text-sm text-cream/70">
                    <span>{alt}</span>
                    <a href={photo.src} download={fileName} className={`${downloadLink} self-start`}>
                      <Download size={14} /> {t('download')} · 1120×1400 WebP
                    </a>
                  </figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="media-logo" className="flex flex-col gap-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2 id="media-logo" className="text-2xl font-semibold text-cream">{t('logoTitle')}</h2>
          <p>{t('logoNote')}</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {LOGO_DOWNLOADS.map(logo => (
            <li key={logo.svg} className="flex flex-col gap-4 rounded-2xl border border-white/[0.06] bg-surface p-5">
              <div className={`grid h-36 place-items-center rounded-xl ${logo.surface === 'light' ? 'bg-paper' : 'bg-canvas'}`}>
                {logo.labelKey === 'logoIcon' ? (
                  <BrandLogo variant="app-icon" height={72} alt={t(logo.labelKey)} />
                ) : (
                  <BrandLogo variant="full" surface={logo.surface} height={64} alt={`Logótipo rafael pilartes, ${t(logo.labelKey)}`} />
                )}
              </div>
              <span className="text-sm text-cream/80">{t(logo.labelKey)}</span>
              <div className="flex gap-2">
                <a href={logo.svg} download className={downloadLink}><Download size={14} /> SVG</a>
                <a href={logo.png} download className={downloadLink}><Download size={14} /> PNG</a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
