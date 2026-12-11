import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue
} from 'framer-motion'
import { Lightbulb, LifeBuoy, MessageCircle, type LucideIcon } from 'lucide-react'
import { fadeUpItem, staggerContainer } from '@/lib/animations'
import { cn } from '@/lib/tailwind-merge'

type Card = { name: string; description: string }
type Word = { text: string; highlight: boolean }

const CARD_ICONS: LucideIcon[] = [Lightbulb, LifeBuoy, MessageCircle]

/** Splits the statement into words; text wrapped in *asterisks* is the keyword. */
const toWords = (statement: string): Word[] =>
  statement
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .flatMap(chunk => {
      const highlight = chunk.startsWith('*') && chunk.endsWith('*')
      return chunk
        .replace(/\*/g, '')
        .split(/\s+/)
        .filter(Boolean)
        .map(text => ({ text, highlight }))
    })

const RevealWord = ({
  word,
  index,
  total,
  progress
}: {
  word: Word
  index: number
  total: number
  progress: MotionValue<number>
}) => {
  const start = index / total
  const opacity = useTransform(progress, [start, start + 1 / total], [0.15, 1])

  return (
    <motion.span
      style={{ opacity }}
      className={cn('mr-[0.25em] inline-block', word.highlight && 'text-accent-text')}
    >
      {word.text}
    </motion.span>
  )
}

export const HomeQuality = () => {
  const { t } = useTranslation('home')
  const cards = t('quality.cards', { returnObjects: true }) as Card[]
  const statement = t('quality.statement')
  const words = toWords(statement)
  const textRef = useRef<HTMLParagraphElement>(null)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({ target: textRef, offset: ['start 0.85', 'end 0.45'] })
  const progress = useTransform(scrollYProgress, value => (reduceMotion ? 1 : value))

  return (
    <section id="qualities" className="container relative py-20">
      <span className="font-mono text-sm text-accent-text">{`../${t('quality.subtitle')}`}</span>

      {/* Screen readers get the plain sentence once; the animated words are decorative. */}
      <p className="sr-only">{statement.replace(/\*/g, '')}</p>
      <p
        ref={textRef}
        aria-hidden
        className="mt-6 max-w-5xl text-[clamp(1.75rem,4.6vw,3.5rem)] font-semibold leading-[1.15] tracking-tight text-white"
      >
        {words.map((word, index) => (
          <RevealWord
            key={`${word.text}-${index}`}
            word={word}
            index={index}
            total={words.length}
            progress={progress}
          />
        ))}
      </p>

      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {cards.map((card, index) => {
          const Icon = CARD_ICONS[index] ?? Lightbulb
          return (
            <motion.li
              key={card.name}
              variants={fadeUpItem}
              className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors duration-300 hover:border-accent/40"
            >
              <div className="flex items-center gap-3">
                <Icon aria-hidden className="h-5 w-5 shrink-0 text-accent-text" />
                <h3 className="text-base font-semibold text-white">{card.name}</h3>
              </div>
              <p className="text-sm !leading-relaxed text-white/60">{card.description}</p>
            </motion.li>
          )
        })}
      </motion.ul>
    </section>
  )
}
