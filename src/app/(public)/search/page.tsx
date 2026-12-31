import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { buildMetadata } from '@/lib/seo/metadata'

import { PostListItem } from '@/components/post/post-list-item'
import { Pagination } from '@/components/ui/pagination'
import { DoubleRule } from '@/components/ui/double-rule'
import { SearchBar } from '@/components/ui/search-bar'
import { routes } from '@/config/routes'
import { siteConfig } from '@/config/site'
import { loadSearch } from '@/features/search'
import { loadPostPage } from '@/features/posts'
import {
  firstParam,
  isPlausibleCursor,
  isPlausibleSlug,
  withParams,
} from '@/lib/http/search-params'
import { redirectTo } from '@/lib/next-compat'
import containerStyles from '@styles/layouts/container.module.css'

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

type ItemsOf<T> = T extends { items: infer Items extends readonly unknown[] }
  ? Items[number]
  : never

type PostItem =
  | ItemsOf<Awaited<ReturnType<typeof loadSearch>>>
  | ItemsOf<Awaited<ReturnType<typeof loadPostPage>>>

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getTranslations('seo')
  return buildMetadata({
    title: seo('searchTitle'),
    description: seo('defaultDescription'),
    path: routes.search(),
    noindex: true,
  })
}

export default async function SearchPage({ searchParams }: Props) {
  const query = await searchParams
  const q = firstParam(query.q)?.trim()
  const category = firstParam(query.category)
  const tag = firstParam(query.tag)
  const rawCursor = firstParam(query.cursor)
  const cursor = rawCursor !== undefined && isPlausibleCursor(rawCursor) ? rawCursor : undefined

  const [t, common] = await Promise.all([getTranslations('search'), getTranslations('common')])

  const searching = q !== undefined
  const tooShort = searching && q.length < siteConfig.searchMinLength

  let items: PostItem[] = []
  let nextCursor: string | null = null

  if (searching && !tooShort) {
    const page = await loadSearch({ q, cursor })
    if (page === 'bad-cursor') redirectTo(routes.search({ q }))
    items = page.items
    nextCursor = page.nextCursor
  } else if (!searching) {
    const page = await loadPostPage({
      cursor,
      category: category !== undefined && isPlausibleSlug(category) ? category : undefined,
      tag: tag !== undefined && isPlausibleSlug(tag) ? tag : undefined,
    })
    if (page === 'bad-cursor') redirectTo(routes.search())
    items = page.items
    nextCursor = page.nextCursor
  }

  const base = routes.search()
  const keep = searching ? { q } : { category, tag }

  return (
    <>
      <DoubleRule />
      <div className={`${containerStyles.wide} flex flex-col gap-5 pt-14 pb-24`}>
        <h1 className="text-base font-bold text-teal">
          {searching ? t('title') : t('browseTitle')}
        </h1>
        <SearchBar
          action={base}
          defaultValue={q}
          label={t('label')}
          submitLabel={t('submit')}
          size="xl"
        />

        {tooShort ? (
          <p role="status">{t('tooShort', { min: siteConfig.searchMinLength })}</p>
        ) : null}
        {searching && !tooShort && items.length === 0 ? (
          <p role="status">{t('empty', { query: q })}</p>
        ) : null}

        <div>
          {items.map((post) => (
            <PostListItem key={post.id} post={post} size="small" />
          ))}
        </div>

        <Pagination
          nextHref={nextCursor === null ? null : withParams(base, { ...keep, cursor: nextCursor })}
          firstHref={cursor === undefined ? null : withParams(base, keep)}
          labels={{
            next: common('pagination.next'),
            first: common('pagination.first'),
            nav: common('pagination.label'),
          }}
        />
      </div>
    </>
  )
}
