import { brandPalette } from '@/styles/tokens/palette'

export type ServicePreviewKind = 'browser' | 'phone' | 'api' | 'design'

type ServicePreviewProps = {
  kind: ServicePreviewKind
  /** Real project screen used by the browser/phone previews. */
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
    return (
      <figure aria-label={label} className="self-start mx-auto w-[46%] max-w-[180px] overflow-hidden rounded-[1.6rem] border-4 border-white/10 bg-surface shadow-2xl shadow-black/40">
        <div className="mx-auto my-1.5 h-1.5 w-10 rounded-full bg-white/15" />
        {image ? (
          <img src={image} alt="" loading="lazy" className="aspect-[9/17] w-full object-cover object-left-top" />
        ) : (
          <div className="aspect-[9/17] w-full bg-white/5" />
        )}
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

  const swatches = [brandPalette.black, brandPalette.surface, brandPalette.wine, brandPalette.cream]
  return (
    <figure aria-label={label} className="self-start grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-surface p-4 shadow-2xl shadow-black/40">
      <div className="col-span-2 flex items-end justify-between rounded-lg border border-white/10 p-3">
        <span className="font-poppins text-4xl font-semibold text-white">Aa</span>
        <span className="text-right font-mono text-[11px] text-white/50">
          Poppins
          <br />
          JetBrains Mono
        </span>
      </div>
      {swatches.map(color => (
        <div key={color} className="flex items-center gap-2">
          <span className="h-8 w-8 shrink-0 rounded-md border border-white/10" style={{ backgroundColor: color }} />
          <span className="font-mono text-[11px] uppercase text-white/50">{color}</span>
        </div>
      ))}
    </figure>
  )
}
