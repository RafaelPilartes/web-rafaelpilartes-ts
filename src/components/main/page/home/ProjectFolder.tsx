import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { RxArrowTopRight } from 'react-icons/rx'
import { ProjectEntity } from '@/core/entities/portfolio/ProjectEntity'
import { fadeUpItem } from '@/lib/animations'
import { cn } from '@/lib/tailwind-merge'

/**
 * Up to three distinct screens: the cover in front, then the gallery (real app/site
 * screens). page_thumbnail is only a fallback, it is usually the cover again.
 */
const folderScreens = (project: ProjectEntity): string[] => {
  const candidates = [project.thumbnail?.url, ...(project.images ?? []), project.page_thumbnail?.url]
  return [...new Set(candidates.filter((url): url is string => Boolean(url)))].slice(0, 3)
}

// Resting stack -> fanned out on hover/focus. Index 0 is the front screen.
const SCREEN_POSITIONS = [
  'z-30 rotate-0 group-hover:-translate-y-6 group-hover:rotate-0 group-focus-within:-translate-y-6',
  'z-20 -rotate-2 translate-y-1 group-hover:-translate-x-[18%] group-hover:-translate-y-3 group-hover:-rotate-[9deg] group-focus-within:-translate-x-[18%] group-focus-within:-rotate-[9deg]',
  'z-10 rotate-2 translate-y-2 group-hover:translate-x-[18%] group-hover:-translate-y-3 group-hover:rotate-[9deg] group-focus-within:translate-x-[18%] group-focus-within:rotate-[9deg]'
]

// Touch screens have no hover: keep the back screens half-fanned.
const TOUCH_POSITIONS = [
  '',
  '[@media(hover:none)]:-translate-x-[5%] [@media(hover:none)]:-rotate-[3deg]',
  '[@media(hover:none)]:translate-x-[5%] [@media(hover:none)]:rotate-[3deg]'
]

type ProjectFolderProps = {
  project: ProjectEntity
  index?: number
  className?: string
}

/**
 * A project shown as a folder: the screens sit inside and fan out on hover.
 * Title and screens link to the project; on touch screens the fan is shown
 * half-open so the extra screens are still visible.
 */
export const ProjectFolder = ({ project, index = 0, className }: ProjectFolderProps) => {
  const href = `/works/details/${project.id}/${project.slug}`
  const screens = folderScreens(project)
  const number = String(index + 1).padStart(2, '0')

  return (
    <motion.article
      variants={fadeUpItem}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay: index * 0.1 }}
      className={cn('group relative flex flex-col', className)}
    >
      <div className="relative pt-5">
        {/* Folder tab */}
        <span
          aria-hidden
          className="absolute left-0 top-0 h-6 w-[38%] rounded-t-xl border border-b-0 border-white/10 bg-surface"
        >
          <span className="absolute left-4 top-1.5 font-mono text-[11px] text-white/40">{number}</span>
        </span>

        {/* Folder back */}
        <div className="relative aspect-[4/3] rounded-b-2xl rounded-tr-2xl border border-white/10 bg-surface transition-colors duration-300 group-hover:border-accent/40">
          {/* Screens (the image link) */}
          <Link
            to={href}
            tabIndex={-1}
            aria-hidden
            className="absolute inset-x-[8%] bottom-[22%] top-[10%] block"
          >
            {screens.length === 0 && (
              <span className="absolute inset-0 rounded-lg border border-dashed border-white/10" />
            )}
            {screens.map((src, i) => (
              <img
                key={src}
                src={src}
                alt=""
                loading="lazy"
                decoding="async"
                className={cn(
                  'absolute inset-0 h-full w-full origin-bottom rounded-lg border border-white/10 object-cover object-top shadow-xl shadow-black/50 transition-transform duration-500 ease-out motion-reduce:transition-none',
                  SCREEN_POSITIONS[i],
                  TOUCH_POSITIONS[i]
                )}
              />
            ))}
          </Link>

          {/* Folder front pocket with the text */}
          <div className="absolute inset-x-0 bottom-0 z-40 flex items-end justify-between gap-4 rounded-b-2xl border-t border-white/10 bg-gradient-to-t from-canvas via-canvas/95 to-canvas/80 px-5 pb-5 pt-6 backdrop-blur-sm">
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="font-mono text-xs capitalize text-accent-text">
                {project.category?.toLowerCase().replace('_', ' ') || 'projeto'}
              </span>
              <h3 className="truncate text-xl font-semibold text-white">
                <Link
                  to={href}
                  className="rounded-sm after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:after:content-none"
                >
                  {project.title}
                </Link>
              </h3>
            </div>
            <span
              aria-hidden
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white transition-colors duration-300 group-hover:border-accent group-hover:bg-accent"
            >
              <RxArrowTopRight />
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
