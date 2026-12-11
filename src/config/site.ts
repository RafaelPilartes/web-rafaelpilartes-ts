/**
 * Site-wide identity, social profiles and per-page SEO metadata.
 *
 * Self-contained on purpose (no imports): it is read both by the React app
 * (PageHead) and by the build script (scripts/build-seo.ts) that writes one
 * static HTML file per route plus the image sitemap.
 *
 * To add a social profile, append it to SOCIAL_PROFILES — it flows into the
 * JSON-LD `sameAs` automatically. Never add placeholders or empty URLs.
 */

export const SITE_URL = 'https://rafaelpilartes.com'
export const SITE_NAME = 'Rafael Pilartes'
export const DEFAULT_LOCALE = 'pt_PT'

export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/og/og-default.jpg`,
  width: 1200,
  height: 630,
  alt: 'Logo rafael pilartes e foto de Rafael Pilartes, Full-Stack Developer'
}

export const SOCIAL_PROFILES = [
  { name: 'GitHub', url: 'https://github.com/RafaelPilartes' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/rafael-pilartes-6b9141235/' },
  { name: 'Instagram', url: 'https://www.instagram.com/rafaelpilartes/' }
] as const

export interface ProfilePhoto {
  /** Path under /public (served from rafaelpilartes.com). */
  src: string
  /** 560w variant for galleries. */
  srcSmall: string
  width: number
  height: number
  altPt: string
  altEn: string
}

const photo = (slug: string, altPt: string, altEn: string): ProfilePhoto => ({
  src: `/images/profile/rafael-pilartes-${slug}.webp`,
  srcSmall: `/images/profile/rafael-pilartes-${slug}-560w.webp`,
  width: 1120,
  height: 1400,
  altPt,
  altEn
})

/** Official photos, in the order they appear on /media. */
export const PROFILE_PHOTOS: ProfilePhoto[] = [
  photo('smiling-portrait-wine-background', 'Rafael Pilartes, full-stack developer, retrato a sorrir com fundo vinho', 'Rafael Pilartes, full-stack developer, smiling portrait on a wine background'),
  photo('arms-crossed-wine-studio', 'Rafael Pilartes, full-stack developer, de braços cruzados em estúdio com luz vinho', 'Rafael Pilartes, full-stack developer, arms crossed in a wine-lit studio'),
  photo('turtleneck-arms-crossed-dark-studio', 'Rafael Pilartes de gola alta preta, braços cruzados, em estúdio escuro', 'Rafael Pilartes in a black turtleneck, arms crossed, dark studio'),
  photo('turtleneck-looking-up-dark-studio', 'Rafael Pilartes de gola alta preta a olhar para cima, em estúdio escuro', 'Rafael Pilartes in a black turtleneck looking up, dark studio'),
  photo('seated-portrait-dark-studio', 'Rafael Pilartes sentado, retrato em estúdio escuro', 'Rafael Pilartes seated, portrait in a dark studio'),
  photo('laptop-headphones-white-background', 'Rafael Pilartes com portátil e auscultadores, fundo branco', 'Rafael Pilartes with a laptop and headphones, white background'),
  photo('arms-crossed-white-background', 'Rafael Pilartes de braços cruzados, fundo branco', 'Rafael Pilartes with arms crossed, white background'),
  photo('pointing-white-background', 'Rafael Pilartes a apontar para o lado, fundo branco', 'Rafael Pilartes pointing to the side, white background'),
  photo('shrug-white-background', 'Rafael Pilartes a encolher os ombros, fundo branco', 'Rafael Pilartes shrugging, white background')
]

/** Photo used on /about and as the JSON-LD Person image (hero/about swap pending approval). */
export const MAIN_PROFILE_PHOTO = PROFILE_PHOTOS[0]

export const PERSON = {
  name: 'Rafael Pilartes',
  jobTitle: 'Full-Stack Developer',
  url: `${SITE_URL}/about`,
  knowsAbout: [
    'React', 'React Native', 'Next.js', 'TypeScript', 'Node.js', 'Fastify',
    'Supabase', 'PostgreSQL', 'Firebase', 'Tailwind CSS', 'Expo', 'Figma', 'UI/UX Design'
  ]
}

export interface PageMeta {
  path: string
  title: string
  description: string
}

/** Static public routes. Dynamic routes (projects, posts) are built from Supabase data. */
export const STATIC_PAGES = {
  home: {
    path: '/',
    title: 'Rafael Pilartes | Full-Stack Developer',
    description: 'Rafael Pilartes, full-stack developer. Construo aplicações web e mobile, e o backend que as faz funcionar, com React, React Native, Node.js e Supabase.'
  },
  about: {
    path: '/about',
    title: 'Sobre Rafael Pilartes | Full-Stack Developer',
    description: 'Quem é Rafael Pilartes: percurso, experiência, certificados e as ferramentas com que trabalha todos os dias.'
  },
  services: {
    path: '/services',
    title: 'Serviços | Rafael Pilartes',
    description: 'Aplicações web e mobile, APIs e design de interfaces. O que Rafael Pilartes faz e como trabalha com cada cliente.'
  },
  works: {
    path: '/works',
    title: 'Projetos | Rafael Pilartes',
    description: 'Projetos web, mobile e de design feitos por Rafael Pilartes para clientes em Angola e fora.'
  },
  design: {
    path: '/design',
    title: 'Design | Rafael Pilartes',
    description: 'Identidades visuais e design de Rafael Pilartes: logo, cores, tipografia e aplicações.'
  },
  blog: {
    path: '/blog',
    title: 'Blog | Rafael Pilartes',
    description: 'Artigos de Rafael Pilartes sobre desenvolvimento web e mobile, arquitetura e lições de projetos reais.'
  },
  contacts: {
    path: '/contacts',
    title: 'Contacto | Rafael Pilartes',
    description: 'Fale com Rafael Pilartes sobre o seu projeto web ou mobile.'
  },
  media: {
    path: '/media',
    title: 'Imprensa e media | Rafael Pilartes',
    description: 'Fotos oficiais, bio curta em português e inglês e logótipo de Rafael Pilartes para download.'
  }
} satisfies Record<string, PageMeta>

export const absoluteUrl = (path: string) =>
  path.startsWith('http') ? path : `${SITE_URL}${path}`

/** schema.org WebSite for the home page. */
export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: ['pt', 'en'],
    publisher: { '@id': `${SITE_URL}/#person` }
  }
}

/** schema.org Person, referenced by @id from other pages. */
export function personJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: PERSON.name,
    jobTitle: PERSON.jobTitle,
    url: PERSON.url,
    image: absoluteUrl(MAIN_PROFILE_PHOTO.src),
    sameAs: SOCIAL_PROFILES.map(p => p.url),
    knowsAbout: PERSON.knowsAbout
  }
}

/** schema.org ImageObject for an official photo, credited to Rafael. */
export function photoJsonLd(p: ProfilePhoto) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    contentUrl: absoluteUrl(p.src),
    width: p.width,
    height: p.height,
    caption: p.altPt,
    creator: { '@type': 'Person', name: PERSON.name },
    copyrightHolder: { '@type': 'Person', name: PERSON.name },
    creditText: PERSON.name,
    copyrightNotice: `© ${PERSON.name}`,
    acquireLicensePage: `${SITE_URL}/media`
  }
}
