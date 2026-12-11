import { useRef } from 'react'
import HomeContentText from './HomeContentText'
import { usePointerParallax } from '@/lib/hooks/usePointerParallax'
import ParticlesContainer from '../../ParticlesContainer'

/**
 * Hero in depth: a studio backdrop, a wine light that follows the pointer and
 * the cut-out portrait in front, each moving a few pixels in opposite
 * directions. The portrait is solid (no blend modes or masks on the person).
 * - < md: portrait sits below the text.
 * - md: portrait drops to the bottom-right corner, beside the text.
 * - lg+: portrait fills the right half, anchored to the bottom.
 * Sizing (height capped to the viewport, nav-safe offset) lives in global.css.
 */
export const HomeHeroContainer = () => {
  const heroRef = useRef<HTMLElement>(null)
  usePointerParallax(heroRef)

  return (
    <section ref={heroRef} id="home" className="hero-depth relative w-full overflow-hidden md:min-h-screen">
      {/* Backdrop (slightly oversized so the offset never shows an edge) */}
      <div aria-hidden="true" className="hero-backdrop pointer-events-none absolute -inset-[4%]">
        <img
          src="/images/hero/backdrop.webp"
          srcSet="/images/hero/backdrop-960w.webp 960w, /images/hero/backdrop.webp 1920w"
          sizes="100vw"
          alt=""
          className="h-full w-full object-cover"
        />
      </div>
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0 opacity-40" />

      {/* Wine light that follows the pointer */}
      <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0" />

      {/* Accent glow */}
      <div className="pointer-events-none absolute -right-20 top-1/4 h-[500px] w-[500px] rounded-full bg-accent/20 blur-[150px]" />

      {/* Particles (behind the portrait layers) */}
      <ParticlesContainer />

      <div className="container relative z-10 mx-auto flex items-center pb-6 pt-28 md:min-h-screen md:pb-40 lg:pb-28">
        <div className="w-full md:max-w-[60%] lg:max-w-[50%]">
          <HomeContentText />
        </div>
      </div>

      {/* Portrait */}
      <div className="hero-portrait pointer-events-none relative z-[5] mx-auto w-[min(86vw,420px)] md:absolute md:bottom-0 md:mx-0">
        <div aria-hidden="true" className="hero-halo absolute inset-x-[8%] bottom-[10%] top-[6%] rounded-full" />
        <img
          src="/images/hero/rafael-turtleneck-978w.webp"
          srcSet="/images/hero/rafael-turtleneck-680w.webp 680w, /images/hero/rafael-turtleneck-978w.webp 978w"
          sizes="(min-width: 1200px) min(40vw, 960px), (min-width: 960px) 44vw, (min-width: 768px) 42vw, 86vw"
          width={978}
          height={1236}
          alt="Rafael Pilartes"
          className="hero-subject relative block h-auto w-full select-none"
        />
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
        <span className="font-mono text-[10px] tracking-[0.3em] text-white/40">
          SCROLL
        </span>
        <span className="h-10 w-px bg-gradient-to-b from-accent to-transparent" />
      </div>

      {/* Blend the bottom of the hero into the next section */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-24 bg-gradient-to-t from-canvas to-transparent" />
    </section>
  )
}
