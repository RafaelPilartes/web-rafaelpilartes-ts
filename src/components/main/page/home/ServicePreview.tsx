const MOBILE_FRAMES = [
  '/images/services/kandengue-app-1.webp',
  '/images/services/kandengue-app-2.webp',
  '/images/services/kandengue-app-3.webp'
]
const BRAND_GUIDELINES = '/images/design/rafael-pilartes/mockups/brand-guidelines.webp'

export type ServicePreviewKind = 'browser' | 'phone' | 'api' | 'design'

type ServicePreviewProps = {
  kind: ServicePreviewKind
  /** Real project screen used by the browser preview. */
  image?: string
  label: string
}

/** Small illustrative preview shown when a service is opened. */
export const ServicePreview = ({ kind, image, label }: ServicePreviewProps) => {
  if (kind === 'browser') {
    return (
      <figure aria-label={label} className="self-start overflow-hidden rounded-xl border border-white/10 bg-surface shadow-2xl shadow-black/40">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-accent" />
          <span className="h-2 w-2 rounded-full bg-white/20" />
          <span className="h-2 w-2 rounded-full bg-white/20" />
          <span className="ml-2 h-3 flex-1 rounded bg-white/5" />
        </div>
        {image ? (
          <img src={image} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
        ) : (
          <div className="aspect-[16/10] w-full bg-white/5" />
        )}
      </figure>
    )
  }

  if (kind === 'phone') {
    // Real screens from the Kandengue Atrevido app (React Native).
    return (
      <figure aria-label={label} className="self-start flex items-end justify-center gap-3 py-2">
        {MOBILE_FRAMES.map((src, i) => (
          <div
            key={src}
            className={`w-[30%] max-w-[150px] overflow-hidden rounded-[1.4rem] border-4 border-white/10 bg-surface shadow-2xl shadow-black/40 ${i === 1 ? '-translate-y-3' : ''}`}
          >
            <img src={src} alt="" loading="lazy" className="aspect-[739/1600] w-full object-cover" />
          </div>
        ))}
      </figure>
    )
  }

  if (kind === 'api') {
    return (
      <figure aria-label={label} className="self-start overflow-hidden rounded-xl border border-white/10 bg-surface font-mono text-[12px] leading-relaxed shadow-2xl shadow-black/40">
        <div className="border-b border-white/10 px-4 py-2 text-white/40">GET /v1/projects?status=published</div>
        <pre className="overflow-hidden px-4 py-3 text-white/70">
          <span className="text-white/40">200 OK · 84 ms</span>
          {'\n{\n  '}<span className="text-accent-text">"data"</span>{': [\n    { '}<span className="text-accent-text">"id"</span>{': "p_1042", '}<span className="text-accent-text">"title"</span>{': "…" }\n  ],\n  '}<span className="text-accent-text">"total"</span>{': 8\n}'}
        </pre>
      </figure>
    )
  }

  // Branding: the brand guidelines from the Rafael Pilartes identity case.
  return (
    <figure aria-label={label} className="self-start overflow-hidden rounded-xl border border-white/10 bg-surface shadow-2xl shadow-black/40">
      <img src={BRAND_GUIDELINES} alt="" loading="lazy" className="aspect-[1080/829] w-full object-cover" />
    </figure>
  )
}
