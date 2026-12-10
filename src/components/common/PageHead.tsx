import { useEffect } from 'react'
import { DEFAULT_OG_IMAGE, SITE_NAME, absoluteUrl } from '@/config/site'

interface PageHeadProps {
  title: string
  description: string
  /** Route path, used for canonical and og:url. */
  path: string
  image?: { url: string; width?: number; height?: number; alt?: string }
  type?: 'website' | 'article' | 'profile'
  /** schema.org objects rendered as JSON-LD. */
  jsonLd?: object[]
  noIndex?: boolean
}

const ATTR = 'data-page-head'

function upsertMeta(key: 'name' | 'property', id: string, content?: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${key}="${id}"]`)
  if (!content) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(key, id)
    document.head.appendChild(el)
  }
  el.setAttribute(ATTR, '')
  el.content = content
}

/**
 * Per-page <head> for client-side navigation. The build step
 * (scripts/build-seo.ts) writes the same tags into each route's static HTML,
 * so crawlers get them without running JavaScript.
 */
export function PageHead({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  type = 'website',
  jsonLd = [],
  noIndex = false
}: PageHeadProps) {
  const jsonLdKey = JSON.stringify(jsonLd)

  useEffect(() => {
    const url = absoluteUrl(path)
    const imageUrl = absoluteUrl(image.url)
    document.title = title

    upsertMeta('name', 'description', description)
    upsertMeta('name', 'robots', noIndex ? 'noindex, follow' : undefined)
    upsertMeta('property', 'og:type', type)
    upsertMeta('property', 'og:site_name', SITE_NAME)
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:image', imageUrl)
    upsertMeta('property', 'og:image:width', image.width?.toString())
    upsertMeta('property', 'og:image:height', image.height?.toString())
    upsertMeta('property', 'og:image:alt', image.alt)
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', imageUrl)
    upsertMeta('name', 'twitter:image:alt', image.alt)

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = url

    document.head
      .querySelectorAll(`script[type="application/ld+json"][${ATTR}]`)
      .forEach(s => s.remove())
    for (const data of JSON.parse(jsonLdKey) as object[]) {
      const script = document.createElement('script')
      script.type = 'application/ld+json'
      script.setAttribute(ATTR, '')
      script.textContent = JSON.stringify(data)
      document.head.appendChild(script)
    }
  }, [title, description, path, image.url, image.width, image.height, image.alt, type, jsonLdKey, noIndex])

  return null
}
