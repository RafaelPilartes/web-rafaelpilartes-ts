import { CSSProperties, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { X } from 'lucide-react'
import { SafeSvg } from '../SafeSvg'
import { blockList, blockString, blockText, hexToRgb, isHex, luminance, numberList } from '@/lib/design/blocks'
import { cn } from '@/lib/tailwind-merge'
import { BlockHeading, BlockProps, Prose } from './shared'

/** Routes that were tried and dropped, each with a ✕ and the reason. */
export const RejectedBlock = ({ block, isPt, label }: BlockProps) => {
  const { t } = useTranslation('design')
  const items = blockList(block.data, 'items').filter(item => blockString(item, 'image'))
  if (items.length === 0) return null

  return (
    <>
      <BlockHeading label={label} />
      <Prose text={blockText(block.data, 'intro', isPt)} className="mb-12" />
      <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => {
          const name = blockText(item, 'name', isPt)
          return (
            <li key={`${blockString(item, 'image')}-${index}`} className="flex flex-col gap-4">
              <div className="case-line relative flex aspect-[16/10] items-center justify-center border bg-white p-8">
                <img src={blockString(item, 'image')} alt={name} loading="lazy" className="max-h-full max-w-full object-contain opacity-80 grayscale-[30%]" />
                <span aria-label={t('rejected.badge')} className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white">
                  <X className="h-4 w-4" aria-hidden />
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                {name && <h3 className="case-fg font-semibold">{name}</h3>}
                <p className="case-muted text-sm !leading-relaxed">{blockText(item, 'reason', isPt)}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export const VariationsBlock = ({ block, isPt, label }: BlockProps) => {
  const items = blockList(block.data, 'items').filter(item => blockString(item, 'image'))
  if (items.length === 0) return null

  return (
    <>
      <BlockHeading label={label} />
      <Prose text={blockText(block.data, 'intro', isPt)} className="mb-12" />
      <ul className="grid max-w-[1064px] gap-6 sm:grid-cols-2">
        {items.map((item, index) => {
          const background = blockString(item, 'background')
          const name = blockText(item, 'label', isPt)
          return (
            <li key={`${blockString(item, 'image')}-${index}`}>
              <figure>
                <div
                  className="case-line flex aspect-[16/9] max-w-[520px] items-center justify-center border p-[12%]"
                  style={{ background: isHex(background) ? background : undefined }}
                >
                  <img src={blockString(item, 'image')} alt={name} loading="lazy" className="max-h-full max-w-full object-contain" />
                </div>
                {name && <figcaption className="case-faint mt-3 font-mono text-xs uppercase tracking-[0.15em]">{name}</figcaption>}
              </figure>
            </li>
          )
        })}
      </ul>
    </>
  )
}

/** The icon large, then at each real pixel size, with the minimum marked. */
export const IconBlock = ({ block, isPt, label }: BlockProps) => {
  const { t } = useTranslation('design')
  const image = blockString(block.data, 'image')
  if (!image) return null
  const sizes = numberList(blockString(block.data, 'sizes') || '16, 24, 32, 48, 64, 128')
  const minSize = numberList(blockString(block.data, 'min_size'))[0]
  const background = blockString(block.data, 'background')

  return (
    <>
      <BlockHeading label={label} />
      <div className="grid items-end gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <img src={image} alt={t('icon.alt')} className="aspect-square w-full max-w-[320px] object-contain" />
        <div className="flex flex-col gap-8">
          <ul
            className="case-line flex flex-wrap items-end gap-x-8 gap-y-6 border p-8"
            style={{ background: isHex(background) ? background : undefined }}
          >
            {sizes.map(size => (
              <li key={size} className="flex flex-col items-center gap-3">
                <img src={image} alt="" width={size} height={size} style={{ width: size, height: size }} className="object-contain" />
                <span className={cn('font-mono text-xs', size === minSize ? 'case-accent' : 'case-faint')}>
                  {size === minSize ? t('icon.min', { size }) : `${size}px`}
                </span>
              </li>
            ))}
          </ul>
          <Prose text={blockText(block.data, 'note', isPt)} />
        </div>
      </div>
    </>
  )
}

/** Swatches rendered from the hex values; clicking one copies its hex. */
export const ColorBlock = ({ block, isPt, label }: BlockProps) => {
  const { t } = useTranslation('design')
  const colors = blockList(block.data, 'colors').filter(color => isHex(blockString(color, 'hex')))
  if (colors.length === 0) return null

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex)
      toast.success(t('copied', { hex }))
    } catch {
      /* clipboard can be blocked; the hex is on screen anyway */
    }
  }

  return (
    <>
      <BlockHeading label={label} />
      <Prose text={blockText(block.data, 'intro', isPt)} className="mb-12" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {colors.map(color => {
          const hex = blockString(color, 'hex').toUpperCase()
          const name = blockText(color, 'name', isPt) || hex
          const role = blockText(color, 'role', isPt)
          // Cream or ink, whichever contrasts more with the swatch (WCAG ratio).
          const level = luminance(hex)
          const onDark = (luminance('#F4EFEA') + 0.05) / (level + 0.05) > (level + 0.05) / (luminance('#0A0B13') + 0.05)
          return (
            <li key={hex}>
              <button
                type="button"
                onClick={() => copy(hex)}
                aria-label={t('copyHex', { hex })}
                className="group flex aspect-[3/4] w-full flex-col justify-between p-4 text-left ring-1 ring-inset ring-black/10 transition-transform duration-300 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                style={{ background: hex, color: onDark ? '#F4EFEA' : '#0A0B13' }}
              >
                <span className="font-semibold">{name}</span>
                <span className="flex flex-col gap-1 font-mono text-xs">
                  {role && <span className="opacity-80">{role}</span>}
                  <span>{hex}</span>
                  <span className="opacity-70">{`RGB ${hexToRgb(hex)}`}</span>
                  <span className="mt-1 opacity-0 transition-opacity group-hover:opacity-80 group-focus-visible:opacity-80">{t('copyHint')}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

/** Loads a brand font file under its own family name; returns true once it is usable. */
const useFontFace = (family: string, url: string, style: string) => {
  const [ready, setReady] = useState(!url)
  useEffect(() => {
    if (!url || !family || typeof FontFace === 'undefined') return
    let cancelled = false
    const face = new FontFace(family, `url(${JSON.stringify(url)})`, { style: style === 'italic' ? 'italic' : 'normal', weight: '100 900' })
    face
      .load()
      .then(loaded => {
        document.fonts.add(loaded)
        if (!cancelled) setReady(true)
      })
      .catch(() => !cancelled && setReady(true))
    return () => {
      cancelled = true
    }
  }, [family, url, style])
  return ready
}

const TypefaceSpecimen = ({ face, isPt }: { face: Record<string, unknown>; isPt: boolean }) => {
  const { t } = useTranslation('design')
  const family = blockString(face, 'family')
  const style = blockString(face, 'style') || 'normal'
  const ready = useFontFace(family, blockString(face, 'font_url'), style)
  const weights = numberList(blockString(face, 'weights') || '400')
  const sample = blockText(face, 'sample', isPt) || t('typography.sample')
  const fontStyle: CSSProperties = { fontFamily: `"${family}", sans-serif`, fontStyle: style === 'italic' ? 'italic' : 'normal' }

  return (
    <li className="case-line grid gap-8 border-t py-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
      <div className="flex items-end gap-6">
        <span aria-hidden className={cn('case-fg text-[clamp(5rem,12vw,9rem)] leading-[0.85] transition-opacity', ready ? 'opacity-100' : 'opacity-0')} style={{ ...fontStyle, fontWeight: weights[weights.length - 1] }}>
          Aa
        </span>
        <div className="flex flex-col gap-1 pb-2">
          <span className="case-fg text-xl font-semibold">{family}</span>
          <span className="case-faint font-mono text-xs">{blockText(face, 'role', isPt)}</span>
        </div>
      </div>
      <div className="flex flex-col justify-end gap-6">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {weights.map(weight => (
            <li key={weight} className="case-fg flex items-baseline gap-2">
              <span className="text-2xl" style={{ ...fontStyle, fontWeight: weight }}>Aa</span>
              <span className="case-faint font-mono text-xs">{weight}</span>
            </li>
          ))}
        </ul>
        <p className="case-fg text-[clamp(1.25rem,2.2vw,1.75rem)] leading-snug" style={{ ...fontStyle, fontWeight: weights[0] }}>
          {sample}
        </p>
      </div>
    </li>
  )
}

export const TypographyBlock = ({ block, isPt, label }: BlockProps) => {
  const faces = blockList(block.data, 'faces').filter(face => blockString(face, 'family'))
  if (faces.length === 0) return null
  return (
    <>
      <BlockHeading label={label} />
      <Prose text={blockText(block.data, 'intro', isPt)} className="mb-10" />
      <ul>
        {faces.map((face, index) => (
          <TypefaceSpecimen key={`${blockString(face, 'family')}-${index}`} face={face} isPt={isPt} />
        ))}
      </ul>
    </>
  )
}

export const GraphicBlock = ({ block, isPt, label }: BlockProps) => {
  const svg = blockString(block.data, 'svg')
  const image = blockString(block.data, 'image')
  const title = blockText(block.data, 'title', isPt)
  if (!svg && !image) return null

  return (
    <>
      <BlockHeading label={label} title={title} />
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        {svg ? (
          <SafeSvg markup={svg} label={title} className="case-fg aspect-[4/3] w-full" />
        ) : (
          <img src={image} alt={title} loading="lazy" className="w-full object-contain" />
        )}
        <Prose text={blockText(block.data, 'text', isPt)} />
      </div>
    </>
  )
}
