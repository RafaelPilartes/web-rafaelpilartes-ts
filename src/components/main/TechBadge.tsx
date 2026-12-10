import { cn } from '../../lib/tailwind-merge'
import { motion } from 'framer-motion'
import { ComponentProps } from 'react'

type TechBadgeProps = ComponentProps<typeof motion.span> & {
  name: string
  className?: string
}

export const TechBadge = ({ name, className, ...props }: TechBadgeProps) => {
  return (
    <motion.span
      className={cn(
        'text-cream bg-accent-deep/80 text-sm py-1 px-3 rounded-lg hover:bg-accent-deep transition-all duration-200',
        className
      )}
      {...props}
    >
      {name}
    </motion.span>
  )
}
