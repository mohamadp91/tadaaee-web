import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { PostListItem } from '@/components/post/post-list-item'
import { JsonLd } from '@/components/seo/json-ld'
import { DoubleRule } from '@/components/ui/double-rule'
import { Tabs } from '@/components/ui/tabs'
import { Pagination } from '@/components/ui/pagination'
import { routes } from '@/config/routes'
import { loadPopularPage, loadPostPage } from '@/features/posts'
import { getShellData } from '@/features/site'
import { firstParam, isPlausibleCursor, withParams } from '@/lib/http/search-params'
import { isPostType } from '@/config/post-types'
import { joinPostTypeNames } from '@/lib/i18n/post-type-label'
import { breadcrumbLd } from '@/lib/seo/json-ld'
import { buildMetadata } from '@/lib/seo/metadata'
import containerStyles from '@styles/layouts/container.module.css'

const POPULAR_LIMIT = 20

interface Props {
  params: Promise<{ type: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { type } = await params
  if (!isPostType(type)) return {}
  const [tt, query] = await Promise.all([getTranslations('postTypes'), searchParams])
  return buildMetadata({
    title: joinPostTypeNames(tt(`${type}.name`), tt(`${type}.secondary`)),
    description: tt(`${type}.description`),
    path: routes.type(type),
    noindex: firstParam(query.sort) === 'popular',
  })
}

export default async function TypePage({ params, searchParams }: Props) {
  const { type } = await params
  if (!isPostType(type)) notFound()
  const query = await searchParams
  const popular = firstParam(query.sort) === 'popular'
  const rawCursor = firstParam(query.cursor)
  const cursor = rawCursor !== undefined && isPlausibleCursor(rawCursor) ? rawCursor : undefined

  const [t, tt, common, seo, shell] = await Promise.all([
    getTranslations('list'),
    getTranslations('postTypes'),
    getTranslations('common'),
    getTranslations('seo'),
    getShellData(),
  ])

  let posts: Awaited<ReturnType<typeof loadPopularPage>> = []
  let nextCursor: string | null = null
  if (popular) {
    posts = await loadPopularPage(type, POPULAR_LIMIT)
  } else {
    const page = await loadPostPage({ type, cursor })
    if (page === 'bad-cursor') permanentRedirect(routes.type(type))
    posts = page.items
    nextCursor = page.nextCursor
  }

  const base = routes.type(type)
  const name = tt(`${type}.name`)
  const secondary = tt(`${type}.secondary`)
  const count = shell.counts[type]

  const [first, ...rest] = posts

  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: seo('breadcrumbHome'), path: routes.home() },
          { name: joinPostTypeNames(name, secondary), path: base },
        ])}
      />
      <header className={`${containerStyles.wide} pt-10 md:pt-14`}>
        <DoubleRule />
        <div className="mt-6 flex flex-wrap items-baseline gap-x-4">
          <h1 className="font-display text-7xl leading-[1.1] font-bold md:text-[128px]">{name}</h1>
          {secondary === '' ? null : (
            <span className="text-3xl text-ink-meta md:text-[40px]">({secondary})</span>
          )}
        </div>
        <p className="mt-1.5 mb-5 text-xl text-ink-2 md:text-[22px]">
          {tt(`${type}.description`)}
          {count === undefined ? null : ` · ${t('count', { count })}`}
        </p>
      </header>

      <div className="border-y border-rule">
        <div className={containerStyles.wide}>
          <Tabs
            label={t('sortLabel')}
            items={[
              { key: 'newest', label: t('sort.newest'), href: base, current: !popular },
              {
                key: 'popular',
                label: t('sort.popular'),
                href: `${base}?sort=popular`,
                current: popular,
              },
            ]}
          />
        </div>
      </div>

      <div className={`${containerStyles.wide} pt-6`}>
        {first === undefined ? (
          <p className="py-10 text-lg">{t('empty')}</p>
        ) : (
          <div className="flex flex-col lg:flex-row lg:items-start lg:gap-14">
            <div className="lg:w-[620px] lg:flex-none">
              <PostListItem post={first} size="feature" />
            </div>
            <div className="flex-1">
              {rest.map((post) => (
                <PostListItem key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}
        {popular ? null : (
          <div className="py-12">
            <Pagination
              nextHref={nextCursor === null ? null : withParams(base, { cursor: nextCursor })}
              firstHref={cursor === undefined ? null : base}
              labels={{
                next: common('pagination.next'),
                first: common('pagination.first'),
                nav: common('pagination.label'),
              }}
            />
          </div>
        )}
      </div>
    </>
  )
}
