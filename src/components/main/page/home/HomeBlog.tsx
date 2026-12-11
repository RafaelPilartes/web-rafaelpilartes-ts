import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { HiArrowNarrowRight } from 'react-icons/hi'
import { useLatestPosts } from '@/viewModels/blog-post.viewmodel'
import { getDateLocale } from '@/utils/dateLocale'

/** Home: the three latest published articles. Renders nothing while there are none. */
export const HomeBlog = () => {
  const { t, i18n } = useTranslation('home')
  const { data: posts = [] } = useLatestPosts(3)
  if (posts.length === 0) return null
  const dateLocale = getDateLocale(i18n.language)

  return (
    <section id="blog" className="container relative py-20">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="flex max-w-2xl flex-col gap-3">
          <span className="font-mono text-sm text-accent-text">{`../${t('blog.subtitle')}`}</span>
          <h2 className="h3 text-white">{t('blog.title')}</h2>
          <p className="!leading-relaxed text-white/60">{t('blog.description')}</p>
        </div>
        <Link to="/blog" className="inline-flex shrink-0 items-center gap-2 font-mono text-sm text-accent-text hover:underline">
          {t('blog.seeAll')} <HiArrowNarrowRight />
        </Link>
      </div>

      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {posts.map(post => (
          <li key={post.id || post.slug}>
            <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors duration-300 hover:border-accent/40">
              <Link to={`/blog/${post.slug}`} tabIndex={-1} aria-hidden className="block aspect-[16/9] overflow-hidden bg-surface">
                {post.cover_image && (
                  <img
                    src={post.cover_image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={event => (event.currentTarget.style.display = 'none')}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
              </Link>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <span className="font-mono text-xs text-white/50">
                  {[post.category?.name, post.published_at && new Date(post.published_at).toLocaleDateString(dateLocale, { day: '2-digit', month: 'short', year: 'numeric' })]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <h3 className="text-lg font-semibold leading-snug text-white">
                  <Link to={`/blog/${post.slug}`} className="hover:text-accent-text">{post.title}</Link>
                </h3>
                {post.excerpt && <p className="line-clamp-3 text-sm !leading-relaxed text-white/60">{post.excerpt}</p>}
                <Link to={`/blog/${post.slug}`} className="mt-auto inline-flex items-center gap-2 pt-2 font-mono text-sm text-accent-text">
                  {t('blog.read')} <HiArrowNarrowRight />
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}
