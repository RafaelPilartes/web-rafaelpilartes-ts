import { Link } from 'react-router-dom'

/** "4 ▰ 4": the zero is the brand's slanted cut block, split in two. */
function NotFoundIllustration() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center gap-3 font-poppins text-[96px] font-extrabold leading-none text-cream sm:gap-5 sm:text-[160px]"
    >
      <span>4</span>
      <svg viewBox="0 0 120 150" className="h-[84px] w-auto sm:h-[140px]" fill="none">
        {/* upper half of the block */}
        <polygon points="42,0 120,0 94,70 16,70" fill="rgb(var(--color-accent))" />
        {/* lower half, knocked out of place */}
        <polygon points="14,84 92,84 70,150 -8,150" fill="rgb(var(--color-accent-deep))" transform="rotate(-6 40 117)" />
        {/* falling fragments */}
        <polygon points="100,86 112,86 108,96 96,96" fill="rgb(var(--color-accent-text))" />
        <polygon points="106,108 114,108 111,115 103,115" fill="rgb(var(--color-cream))" opacity="0.5" />
      </svg>
      <span>4</span>
    </div>
  )
}

function FourOhFour() {
  return (
    <section className="flex min-h-[80vh] w-full flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <NotFoundIllustration />
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-text">
        {'> erro 404 · rota não encontrada'}
      </p>
      <h1 className="text-3xl font-semibold text-cream sm:text-4xl">
        Ops... Página não encontrada!
      </h1>
      <p className="max-w-md text-base">
        A página que procura não existe ou mudou de sítio. Volte ao início para
        continuar a navegar.
      </p>
      <Link
        to="/"
        className="rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-text"
      >
        Voltar ao início
      </Link>
    </section>
  )
}

export default FourOhFour
