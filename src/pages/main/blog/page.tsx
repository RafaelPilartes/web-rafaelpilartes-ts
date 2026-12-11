import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { getDateLocale } from '@/utils/dateLocale'
import Circles from '../../../components/main/Circles'
import { PageIntroduction } from '../../../components/main/PageIntroduction'
import { Link } from 'react-router-dom'
import { parsePage, useUrlState } from '@/lib/hooks/useUrlState'
import { AiOutlineArrowRight } from 'react-icons/ai'
import { HiChevronLeft, HiChevronRight, HiMagnifyingGlass } from 'react-icons/hi2'
import { useBlogCategoryViewModel } from '@/viewModels/blog-category.viewmodel'
import { useBlogPostViewModel } from '@/viewModels/blog-post.viewmodel'
import { Skeleton } from '../../../components/main/ui/Skeleton'

const ITEMS_PER_PAGE = 6

// Simple internal hook to debounce search query
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)
    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])
  return debouncedValue
}

const BlogPostSkeleton = () => (
   <div className="bg-[#55555525] rounded-xl overflow-hidden h-[420px] border border-transparent flex flex-col">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="p-6 flex flex-col flex-1 gap-3">
        <Skeleton className="w-24 h-3" />
        <Skeleton className="w-full h-5 mt-1" />
        <Skeleton className="w-3/4 h-5" />
        <Skeleton className="w-full h-3 mt-3" />
        <Skeleton className="w-full h-3" />
        <Skeleton className="w-4/5 h-3" />
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-800">
           <div className="flex items-center gap-2">
             <Skeleton className="w-7 h-7 rounded-full" />
             <Skeleton className="w-16 h-3" />
           </div>
           <Skeleton className="w-16 h-4" />
        </div>
      </div>
   </div>
)

const Blog = () => {
  const { t, i18n } = useTranslation('blog')
  const [urlState, setUrlState] = useUrlState({ q: '', category: '', page: '1' })
  const searchQuery = urlState.q
  const currentPage = parsePage(urlState.page)
  const setCurrentPage = (page: number) => {
    setUrlState({ page })
    document.getElementById('blog-list')?.scrollIntoView({ behavior: 'smooth' })
  }

  const debouncedSearch = useDebounce(searchQuery, 500)

  // API Hooks
  const { getAllCategories } = useBlogCategoryViewModel()
  const { getAllPosts } = useBlogPostViewModel()

  const { data: catResponse, isLoading: isLoadingCats } = getAllCategories()
  const categories = catResponse?.data || []
  // The URL carries the category slug; the API filters by id.
  const activeCategory = categories.find(cat => cat.slug === urlState.category)
  const activeFilterId = activeCategory?.id ?? 'ALL'
  const waitingForCategory = Boolean(urlState.category) && isLoadingCats

  // Setup Filters
  const filters = activeFilterId !== 'ALL' ? { category_id: activeFilterId } : undefined
  const offset = (currentPage - 1) * ITEMS_PER_PAGE

  const { data: postResponse, isLoading: isLoadingPosts, isError: isErrorPosts } = getAllPosts(ITEMS_PER_PAGE, offset, debouncedSearch, filters)

  const posts = postResponse?.data || []
  const totalCount = postResponse?.pagination?.total || 0
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)

  const handleFilterChange = (categorySlug: string) => {
    setUrlState({ category: categorySlug === 'ALL' ? null : categorySlug, page: null })
  }

  const handleSearch = (value: string) => {
    setUrlState({ q: value, page: null }, { replace: true })
  }

  const introductionData = {
    subtitle: t('subtitle'),
    title: t('title'),
    description: t('description'),
    backLabel: t('back')
  }

  const dateLocale = getDateLocale(i18n.language)

  return (
    <main className="flex flex-col gap-6 items-center justify-center">
      <PageIntroduction {...introductionData} />

      <section id="blog-list" className="container scroll-mt-24 py-4">
        {/* Search + Filter Bar */}
        <div className="flex flex-col gap-4 mb-10">
          {/* Search */}
          <div className="relative max-w-md mx-auto w-full">
            <HiMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              placeholder={t('search_placeholder')}
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full h-12 bg-[#55555525] rounded-xl pl-11 pr-4 text-white placeholder:text-gray-600 border border-gray-800 focus:border-accent/50 focus:outline-none transition-all"
            />
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => handleFilterChange('ALL')}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 border
                ${
                  activeFilterId === 'ALL'
                    ? 'bg-accent text-white border-accent'
                    : 'bg-transparent text-gray-400 border-gray-700 hover:border-accent/50 hover:text-white'
                }`}
            >
              {t('filter_all')}
            </button>
            {isLoadingCats ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="w-20 h-8 rounded-full" />
              ))
            ) : categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleFilterChange(cat.slug)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 border
                  ${
                    activeFilterId === cat.id
                      ? 'bg-accent text-white border-accent'
                      : 'bg-transparent text-gray-400 border-gray-700 hover:border-accent/50 hover:text-white'
                  }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Blog Cards Grid */}
        {isErrorPosts ? (
           <p className="text-center text-accent-text py-20 bg-accent/10 rounded-2xl">
              {t('error')}
           </p>
        ) : isLoadingPosts || waitingForCategory ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 3 }).map((_, i) => <BlogPostSkeleton key={i} />)}
           </div>
        ) : posts.length === 0 ? (
           <div className="text-center text-gray-500 py-20 border border-white/10 rounded-2xl bg-white/5">
              {t('empty')}
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <div
                key={post.id || post.slug}
                className="bg-[#55555525] rounded-xl overflow-hidden group hover:-translate-y-2 transition-all duration-300 border border-transparent hover:border-accent/20 flex flex-col"
              >
                {/* Cover Image (opens the post) */}
                <Link
                  to={`/blog/${post.slug}`}
                  tabIndex={-1}
                  aria-hidden
                  className="block h-48 w-full bg-gray-700/50 relative overflow-hidden"
                >
                  {post.cover_image && (
                    <img
                      src={post.cover_image}
                      alt={`Capa do artigo: ${post.title}`}
                      width={1200}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      onError={e => {
                        // Broken remote cover: fall back to the plain card background.
                        e.currentTarget.style.display = 'none'
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  )}
                  {/* Category Badge */}
                  {post.category && (
                    <span
                      className={`absolute top-3 right-3 text-[10px] font-semibold px-3 py-1 rounded-full border bg-black/60 text-white backdrop-blur-sm border-white/10`}
                    >
                      {post.category.name}
                    </span>
                  )}
                </Link>

                {/* Content */}
                <div className="p-6 flex flex-col flex-1">
                  {/* Date */}
                  <span className="text-xs text-gray-500 mb-2">
                    {post.published_at
                      ? new Date(post.published_at).toLocaleDateString(dateLocale, {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric'
                        })
                      : ''}
                  </span>

                  {/* Title */}
                  <h3 className="text-lg font-bold mb-3 text-white group-hover:text-accent-text transition-colors line-clamp-2">
                    <Link
                      to={`/blog/${post.slug}`}
                      className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {post.title}
                    </Link>
                  </h3>

                  {/* Excerpt */}
                  <p className="text-gray-400 text-sm mb-6 flex-1 line-clamp-3">
                    {post.excerpt}
                  </p>

                  {/* Author + Read More */}
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-800">
                    {/* Author */}
                    <div className="flex min-w-0 items-center gap-2">
                      {post.author_avatar ? (
                        <img
                          src={post.author_avatar}
                          alt={post.author_name ?? ''}
                          className="w-7 h-7 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-gray-700" />
                      )}
                      <span className="text-xs text-gray-500">
                        {post.author_name || t('unknown_author')}
                      </span>
                    </div>

                    {/* Read more */}
                    <Link
                      to={`/blog/${post.slug}`}
                      className="group/btn inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-accent/40 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-accent hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {t('read_more')}
                      <AiOutlineArrowRight className="transition-transform group-hover/btn:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 pt-12 pb-4">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1 || isLoadingPosts}
              className="p-2.5 rounded-lg border border-gray-700 text-gray-400 hover:border-accent hover:text-accent-text transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <HiChevronLeft size={20} />
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                     key={page}
                     onClick={() => setCurrentPage(page)}
                     disabled={isLoadingPosts}
                     className={`w-10 h-10 rounded-lg text-sm font-medium transition-all duration-300
                      ${
                        currentPage === page
                          ? 'bg-accent text-white shadow-lg shadow-accent/25'
                          : 'text-gray-400 hover:text-white hover:bg-gray-800'
                      }`}
                  >
                    {page}
                  </button>
                )
              )}
            </div>

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages || isLoadingPosts}
              className="p-2.5 rounded-lg border border-gray-700 text-gray-400 hover:border-accent hover:text-accent-text transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <HiChevronRight size={20} />
            </button>
          </div>
        )}
      </section>

      <Circles />
    </main>
  )
}
export default Blog
