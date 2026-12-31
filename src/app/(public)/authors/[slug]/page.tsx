import { getTranslations } from 'next-intl/server'
import Image from 'next/image'

import { buildMetadata } from '@/lib/seo/metadata'
import { DoubleRule } from '@/components/ui/double-rule'
import { routes } from '@/config/routes'
import { loadPostPage } from '@/features/posts'
import { PostListItem } from '@/components/post/post-list-item'
import { Pagination } from '@/components/ui/pagination'
import { withParams } from '@/lib/http/search-params'
import { publicMediaPath } from '@/config/media'
import containerStyles from '@styles/layouts/container.module.css'

export async function generateMetadata({ params }: { readonly params: Promise<{ slug: string }> }) {
  const slug = (await params).slug
  const author = await (await import('@/features/posts')).loadAuthor(slug)
  if (author === null) return {}
  const seo = await getTranslations('seo')
  return buildMetadata({
    title: seo('authorTitle', { name: author.name }),
    description: author.bio?.slice(0, 160) ?? seo('defaultDescription'),
    path: routes.author(slug),
  })
}

export default async function AuthorPage({
  params,
}: {
  readonly params: Promise<{ slug: string }>
}) {
  const slug = (await params).slug
  const author = await (await import('@/features/posts')).loadAuthor(slug)
  if (author === null) return null

  const [t, common] = await Promise.all([getTranslations('author'), getTranslations('common')])
  const base = routes.author(slug)

  const [page] = await Promise.all([loadPostPage({ authorSlug: slug })])

  const bio = author.bio?.split(/\n\s*\n/).filter(Boolean) ?? []

  // Type guard for bad-cursor
  const posts = page === 'bad-cursor' ? [] : page.items

  return (
    <>
      <DoubleRule />
      <div className={`${containerStyles.wide} pt-14 pb-24`}>
        <p className="font-bold text-teal">{t('eyebrow')}</p>
        <div className="mt-2 flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-[72px]">
          <div className="flex-1">
            <h1 className="font-display text-6xl leading-[1.15] font-bold md:text-[96px]">
              {author.name}
            </h1>
            {author.teamTitle === null ? null : (
              <p className="text-2xl text-ink-2">{author.teamTitle}</p>
            )}
            <div className="mt-5 flex max-w-[640px] flex-col gap-3 text-xl leading-loose text-pretty">
              {bio.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <section aria-labelledby="author-posts" className="mt-12">
              <h2
                id="author-posts"
                className="mb-2.5 font-display text-[34px] leading-tight font-bold"
              >
                {t('postsTitle', { name: author.name })}
              </h2>
              <div className="mb-2 h-[3px] border-t-2 border-b border-t-ink border-b-rule" />
              {posts.length === 0 ? (
                <p className="py-4">{t('empty')}</p>
              ) : (
                posts.map((post) => <PostListItem key={post.id} post={post} headingLevel={3} />)
              )}
              <Pagination
                nextHref={
                  page !== 'bad-cursor' && page.nextCursor !== null
                    ? withParams(base, { cursor: page.nextCursor })
                    : null
                }
                firstHref={null}
                labels={{
                  next: common('pagination.next'),
                  first: common('pagination.first'),
                  nav: common('pagination.label'),
                }}
              />
            </section>
          </div>

          {author.portraitMediaId === null ? null : (
            <Image
              src={publicMediaPath(author.portraitMediaId)}
              alt={author.name}
              width={340}
              height={425}
              unoptimized
              preload
              className="h-auto w-full max-w-[340px] object-cover lg:flex-none"
            />
          )}
        </div>
      </div>
    </>
  )
}
