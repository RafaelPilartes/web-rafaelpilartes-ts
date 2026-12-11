/**
 * Post-build SEO step (runs after `vite build`, no headless browser needed).
 *
 * For every public route it writes dist/<route>.html: the built index.html with
 * the route's own <title>, description, canonical, Open Graph/Twitter tags and
 * JSON-LD between the `seo:start`/`seo:end` markers. Vercel serves these thanks
 * to `cleanUrls`. It also writes dist/sitemap.xml with image entries.
 *
 * Projects, posts and design works are read from Supabase (public, RLS
 * read-only) at build time. Publishing in the admin queues a rebuild through
 * the site-redeploy Edge Function (see supabase/functions/site-redeploy).
 *
 * Run: node --experimental-strip-types scripts/build-seo.ts
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_LOCALE,
  PROFILE_PHOTOS,
  SITE_NAME,
  SITE_URL,
  STATIC_PAGES,
  absoluteUrl,
  personJsonLd,
  photoJsonLd,
  websiteJsonLd
} from '../src/config/site.ts'

const DIST = 'dist'

interface SitemapImage { loc: string; title?: string }
interface RouteHead {
  path: string
  title: string
  description: string
  type?: string
  image?: { url: string; width?: number; height?: number; alt?: string }
  jsonLd?: object[]
  sitemapImages?: SitemapImage[]
  lastmod?: string
}

// ---------- env (Vercel injects env vars; locally fall back to .env) ----------
function loadEnv(): Record<string, string | undefined> {
  const env: Record<string, string | undefined> = { ...process.env }
  if (existsSync('.env')) {
    for (const line of readFileSync('.env', 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (m && env[m[1]] === undefined) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  }
  return env
}

async function fetchRows<T>(table: string, query: string): Promise<T[]> {
  const env = loadEnv()
  const url = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY ?? env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) {
    console.warn(`[build-seo] Supabase env missing, skipping ${table}`)
    return []
  }
  try {
    const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }
    })
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`)
    return (await res.json()) as T[]
  } catch (error) {
    console.warn(`[build-seo] could not load ${table}:`, error)
    return []
  }
}

// ---------- rendering ----------
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function renderHead(r: RouteHead): string {
  const url = absoluteUrl(r.path)
  const img = r.image ?? DEFAULT_OG_IMAGE
  const imgUrl = absoluteUrl(img.url)
  const tags = [
    `<title>${esc(r.title)}</title>`,
    `<meta name="description" content="${esc(r.description)}" data-page-head />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${r.type ?? 'website'}" data-page-head />`,
    `<meta property="og:site_name" content="${SITE_NAME}" data-page-head />`,
    `<meta property="og:locale" content="${DEFAULT_LOCALE}" />`,
    `<meta property="og:title" content="${esc(r.title)}" data-page-head />`,
    `<meta property="og:description" content="${esc(r.description)}" data-page-head />`,
    `<meta property="og:url" content="${url}" data-page-head />`,
    `<meta property="og:image" content="${esc(imgUrl)}" data-page-head />`,
    img.width ? `<meta property="og:image:width" content="${img.width}" data-page-head />` : '',
    img.height ? `<meta property="og:image:height" content="${img.height}" data-page-head />` : '',
    img.alt ? `<meta property="og:image:alt" content="${esc(img.alt)}" data-page-head />` : '',
    `<meta name="twitter:card" content="summary_large_image" data-page-head />`,
    `<meta name="twitter:title" content="${esc(r.title)}" data-page-head />`,
    `<meta name="twitter:description" content="${esc(r.description)}" data-page-head />`,
    `<meta name="twitter:image" content="${esc(imgUrl)}" data-page-head />`,
    img.alt ? `<meta name="twitter:image:alt" content="${esc(img.alt)}" data-page-head />` : '',
    ...(r.jsonLd ?? []).map(
      d => `<script type="application/ld+json" data-page-head>${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`
    )
  ].filter(Boolean)
  return `<!-- seo:start -->\n    ${tags.join('\n    ')}\n    <!-- seo:end -->`
}

function writeRoute(template: string, r: RouteHead) {
  const html = template.replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->/, renderHead(r))
  if (html === template) throw new Error('seo markers not found in dist/index.html')
  const file = r.path === '/' ? join(DIST, 'index.html') : join(DIST, `${r.path.replace(/^\//, '')}.html`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

/** Resolves any image reference (absolute, root-relative or bare) to an absolute https URL. */
function toAbsoluteImageUrl(loc: string): string | null {
  try {
    const url = new URL(loc, `${SITE_URL}/`)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

/**
 * Only images we own go in the sitemap: files served from the site itself
 * and uploads in this project's Supabase Storage. Stock photos (Unsplash,
 * etc.) are left out.
 */
function isOwnImage(absolute: string): boolean {
  const { hostname, pathname } = new URL(absolute)
  const siteHost = new URL(SITE_URL).hostname.replace(/^www\./, '')
  if (hostname.replace(/^www\./, '') === siteHost) {
    // Site files must actually exist in the build, or the sitemap points at a 404.
    const exists = existsSync(join(DIST, decodeURIComponent(pathname)))
    if (!exists) console.warn(`[build-seo] sitemap: skipping missing site image ${pathname}`)
    return exists
  }
  const supabaseUrl = loadEnv().VITE_SUPABASE_URL
  return Boolean(
    supabaseUrl &&
      hostname === new URL(supabaseUrl).hostname &&
      pathname.startsWith('/storage/v1/object/public/')
  )
}

function sitemapImages(r: RouteHead): { loc: string; title?: string }[] {
  return (r.sitemapImages ?? []).flatMap(i => {
    const loc = toAbsoluteImageUrl(i.loc)
    return loc && isOwnImage(loc) ? [{ loc, title: i.title }] : []
  })
}

function renderSitemap(routes: RouteHead[]): string {
  const urls = routes.map(r => {
    const images = sitemapImages(r)
      .map(i => `\n    <image:image><image:loc>${esc(i.loc)}</image:loc>${i.title ? `<image:title>${esc(i.title)}</image:title>` : ''}</image:image>`)
      .join('')
    const lastmod = r.lastmod ? `\n    <lastmod>${r.lastmod.slice(0, 10)}</lastmod>` : ''
    return `  <url>\n    <loc>${absoluteUrl(r.path)}</loc>${lastmod}${images}\n  </url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`
}

// ---------- routes ----------
interface ProjectRow { id: string; slug: string; title: string; short_description: string; title_pt?: string | null; short_description_pt?: string | null; thumbnail?: { url?: string }; page_thumbnail?: { url?: string }; updated_at?: string }
interface DesignWorkRow { slug: string; title: string; title_pt?: string | null; summary?: string | null; summary_pt?: string | null; cover_url?: string | null; updated_at?: string }
interface PostRow { slug: string; title: string; excerpt: string; cover_image?: string; published_at?: string; updated_at?: string }

async function main() {
  const template = readFileSync(join(DIST, 'index.html'), 'utf8')
  // Only list images that are visible on the page. The main photo goes on home/about
  // once the hero/about photo swap is approved; until then it is listed on /media only.

  const routes: RouteHead[] = [
    { ...STATIC_PAGES.home, jsonLd: [websiteJsonLd(), personJsonLd()] },
    { ...STATIC_PAGES.about, type: 'profile', jsonLd: [personJsonLd()] },
    { ...STATIC_PAGES.services },
    { ...STATIC_PAGES.works },
    { ...STATIC_PAGES.blog },
    { ...STATIC_PAGES.contacts },
    {
      ...STATIC_PAGES.media,
      jsonLd: [personJsonLd(), ...PROFILE_PHOTOS.map(photoJsonLd)],
      sitemapImages: PROFILE_PHOTOS.map(p => ({ loc: p.src, title: p.altPt }))
    }
  ]

  const projects = await fetchRows<ProjectRow>('projects', 'select=id,slug,title,short_description,title_pt,short_description_pt,thumbnail,page_thumbnail,updated_at&is_published=eq.true&order=sort_order.asc,created_at.desc')
  for (const row of projects) {
    // Static head is Portuguese; fall back to English when the PT field is empty.
    const p = { ...row, title: row.title_pt?.trim() || row.title, short_description: row.short_description_pt?.trim() || row.short_description }
    const path = `/works/details/${p.id}/${p.slug}`
    const image = p.page_thumbnail?.url || p.thumbnail?.url
    routes.push({
      path,
      title: `${p.title} | Projetos de Rafael Pilartes`,
      description: p.short_description,
      type: 'article',
      image: image ? { url: image, alt: `${p.title}, projeto de Rafael Pilartes` } : undefined,
      jsonLd: [{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, description: p.short_description, url: absoluteUrl(path), image, creator: { '@id': `${SITE_URL}/#person` } }],
      sitemapImages: image ? [{ loc: image, title: p.title }] : [],
      lastmod: p.updated_at
    })
  }

  const posts = await fetchRows<PostRow>('blog_posts', 'select=slug,title,excerpt,cover_image,published_at,updated_at&published_at=not.is.null&order=sort_order.asc,published_at.desc')
  for (const p of posts) {
    const path = `/blog/${p.slug}`
    routes.push({
      path,
      title: `${p.title} | Blog de Rafael Pilartes`,
      description: p.excerpt,
      type: 'article',
      image: p.cover_image ? { url: p.cover_image, alt: p.title } : undefined,
      jsonLd: [{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt, url: absoluteUrl(path), image: p.cover_image, datePublished: p.published_at, author: { '@id': `${SITE_URL}/#person` } }],
      sitemapImages: p.cover_image ? [{ loc: p.cover_image, title: p.title }] : [],
      lastmod: p.updated_at ?? p.published_at
    })
  }

  // Design: the list page and each case only exist once something is published
  // (the nav link and home section follow the same rule).
  const designWorks = await fetchRows<DesignWorkRow>('design_works', 'select=slug,title,title_pt,summary,summary_pt,cover_url,updated_at&is_published=eq.true&order=sort_order.asc')
  if (designWorks.length > 0) {
    routes.push({ ...STATIC_PAGES.design, sitemapImages: designWorks.flatMap(w => (w.cover_url ? [{ loc: w.cover_url, title: w.title }] : [])) })
    for (const w of designWorks) {
      const title = w.title_pt?.trim() || w.title
      const description = w.summary_pt?.trim() || w.summary?.trim() || STATIC_PAGES.design.description
      const path = `/design/${w.slug}`
      routes.push({
        path,
        title: `${title} | Design de Rafael Pilartes`,
        description,
        type: 'article',
        image: w.cover_url ? { url: w.cover_url, alt: `${title}, caso de design de Rafael Pilartes` } : undefined,
        jsonLd: [{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: title, description, url: absoluteUrl(path), image: w.cover_url ?? undefined, creator: { '@id': `${SITE_URL}/#person` } }],
        sitemapImages: w.cover_url ? [{ loc: w.cover_url, title }] : [],
        lastmod: w.updated_at
      })
    }
  }

  for (const r of routes) writeRoute(template, r)
  writeFileSync(join(DIST, 'sitemap.xml'), renderSitemap(routes))
  console.log(`[build-seo] ${routes.length} routes (${projects.length} projects, ${posts.length} posts, ${designWorks.length} design works), sitemap with ${routes.reduce((n, r) => n + sitemapImages(r).length, 0)} own images`)
}

main().catch(error => {
  console.error('[build-seo] failed:', error)
  process.exit(1)
})
