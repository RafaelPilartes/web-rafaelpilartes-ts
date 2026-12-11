import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Lightbox, LightboxImage } from '../Lightbox'
import { blockList, blockString, blockText } from '@/lib/design/blocks'
import { cn } from '@/lib/tailwind-merge'
import { BlockHeading, BlockProps, Prose } from './shared'

const galleryImages = ({ block, isPt }: BlockProps): LightboxImage[] =>
  blockList(block.data, 'images')
    .map(item => ({ url: blockString(item, 'url'), caption: blockText(item, 'caption', isPt) || undefined }))
    .filter(item => item.url)

/** Thumbnail that opens the lightbox. */
const Thumb = ({ image, onOpen, className, imgClassName }: { image: LightboxImage; onOpen: () => void; className?: string; imgClassName?: string }) => {
  const { t } = useTranslation('design')
  return (
    <figure className={className}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={t('lightbox.open', { name: image.caption ?? '' })}
        className="case-line group block w-full overflow-hidden border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <img src={image.url} alt={image.caption ?? ''} loading="lazy" className={cn('w-full transition-transform duration-500 group-hover:scale-[1.02]', imgClassName)} />
      </button>
      {image.caption && <figcaption className="case-faint mt-3 text-sm">{image.caption}</figcaption>}
    </figure>
  )
}

/** Mockups: a wide first image, then two columns. */
export const MockupsBlock = (props: BlockProps) => {
  const images = galleryImages(props)
  const [open, setOpen] = useState<number | null>(null)
  if (images.length === 0) return null

  return (
    <>
      <BlockHeading label={props.label} />
      <Prose text={blockText(props.block.data, 'intro', props.isPt)} className="mb-12" />
      <div className="grid gap-x-6 gap-y-10 md:grid-cols-2">
        {images.map((image, index) => (
          <Thumb key={`${image.url}-${index}`} image={image} onOpen={() => setOpen(index)} className={cn(index === 0 && 'md:col-span-2')} imgClassName="h-auto object-cover" />
        ))}
      </div>
      <Lightbox images={images} index={open} onChange={setOpen} />
    </>
  )
}

/** Posts: a 4:5 grid like the feed they were made for. */
export const PostsBlock = (props: BlockProps) => {
  const images = galleryImages(props)
  const [open, setOpen] = useState<number | null>(null)
  if (images.length === 0) return null

  return (
    <>
      <BlockHeading label={props.label} />
      <Prose text={blockText(props.block.data, 'intro', props.isPt)} className="mb-12" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {images.map((image, index) => (
          <Thumb key={`${image.url}-${index}`} image={image} onOpen={() => setOpen(index)} imgClassName="aspect-[4/5] object-cover" />
        ))}
      </div>
      <Lightbox images={images} index={open} onChange={setOpen} />
    </>
  )
}
