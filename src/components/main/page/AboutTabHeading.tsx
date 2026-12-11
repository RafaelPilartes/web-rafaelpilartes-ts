import { motion } from 'framer-motion'

type AboutTabHeadingProps = {
  /** Short path-style label, rendered as `../label` in mono (same voice as SectionTitle). */
  label: string
  title: string
}

/**
 * Heading for the About tabs: mono path label, title and a wine rule that
 * fades out to the right. Replaces the old boxed-icon heading.
 */
export const AboutTabHeading = ({ label, title }: AboutTabHeadingProps) => (
  <div className="mb-8 hidden flex-col gap-2 md:flex">
    <span className="font-mono text-sm text-accent-text">{`../${label}`}</span>
    <div className="flex items-center gap-5">
      <h3 className="shrink-0 text-2xl font-semibold tracking-tight text-white lg:text-3xl">
        {title}
      </h3>
      <motion.span
        aria-hidden
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="h-px flex-1 origin-left bg-gradient-to-r from-accent via-accent/40 to-transparent"
      />
    </div>
  </div>
)
