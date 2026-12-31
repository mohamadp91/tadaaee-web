import Image from 'next/image'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { RoshnaBand } from '@/components/layout/roshna-band'
import { HeroFigure } from '@/components/post/hero-figure'
import { PostCompactItem } from '@/components/post/post-compact-item'
import { PostListItem } from '@/components/post/post-list-item'
import { ArrowLink } from '@/components/ui/arrow-link'
import { SearchBar } from '@/components/ui/search-bar'
import { publicMediaPath } from '@/config/media'
import { POST_TYPES } from '@/config/post-types'
import { WEEKLY_QUOTE } from '@/config/quote'
import { routes } from '@/config/routes'
import { siteConfig } from '@/config/site'
import { joinPostTypeNames } from '@/lib/i18n/post-type-label'
import type { RawAuthor } from '@/schemas/public-content.schema'
import type { ShellData } from '@/types/shell'
import containerStyles from '@styles/layouts/container.module.css'

import type { LandingData } from '../queries'

const firstParagraph = (text: string | null | undefined): string | undefined => {
  const first = text?.split(/\n\s*\n/)[0]?.trim()
  return first === undefined || first === '' ? undefined : first
}

const wide = containerStyles.wide

export async function LandingPage({
  shell,
  data,
  author,
}: {
  readonly shell: ShellData
  readonly data: LandingData
  readonly author: RawAuthor | null
}) {
  const [t, tt] = await Promise.all([getTranslations('landing'), getTranslations('postTypes')])
  const hero = shell.settings?.hero
  const ctaType = siteConfig.landing.ctaType
  const aboutText = firstParagraph(shell.settings?.about) ?? t('about.text')
  const [newest, ...restNewest] = data.newest

  return (
    <>
      {/* Hero: text column and the illustration */}
      <section aria-labelledby="hero-title" className="flex min-h-[640px] flex-col lg:flex-row">
        <div className="flex flex-col justify-center px-5 py-12 md:px-10 lg:w-[700px] lg:flex-none lg:border-e lg:border-gold lg:py-16 lg:ps-[100px] lg:pe-14">
          <p className="font-bold text-teal">{t('about.title')}</p>
          <h1
            id="hero-title"
            className="my-3 font-display text-5xl leading-[1.2] font-bold text-balance md:text-7xl lg:text-[84px]"
          >
            {hero?.title ?? t('hero.default.title')}
          </h1>
          <p className="mb-5 text-xl leading-[1.8] text-pretty text-ink-2 md:text-[26px]">
            {hero?.subtitle ?? t('hero.default.subtitle')}
          </p>
          <div>
            <ArrowLink href={routes.type(ctaType)}>
              {t('hero.cta', { name: tt(`${ctaType}.name`) })}
            </ArrowLink>
          </div>
        </div>
        <figure className="relative m-0 min-h-80 flex-1 overflow-hidden bg-teal-deep">
          <HeroFigure
            label={t('hero.figureLabel')}
            lines={[t('hero.verse.first'), t('hero.verse.second')]}
            poet={t('hero.verse.poet')}
          />
        </figure>
      </section>

      {/* Search */}
      <section
        aria-labelledby="search-title"
        className="border-y border-rule bg-paper-raised py-10 md:py-12"
      >
        <div className={wide}>
          <h2 id="search-title" className="mb-2 text-base font-bold text-teal">
            {t('search.title')}
          </h2>
          <SearchBar
            action={routes.search()}
            label={t('search.label')}
            submitLabel={t('search.submit')}
            size="large"
          />
        </div>
      </section>

      {/* Types map */}
      <section aria-labelledby="types-title" className={`${wide} pt-14 md:pt-[88px]`}>
        <h2
          id="types-title"
          className="mb-2.5 font-display text-4xl leading-tight font-bold md:text-[52px]"
        >
          {t('types.title')}
        </h2>
        <div className="mb-6 h-[3px] border-y-0 border-t-2 border-b border-t-ink border-b-rule" />
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {POST_TYPES.map((type) => {
            const secondary = tt(`${type}.secondary`)
            return (
              <li key={type} className="border-t-2 border-ink pt-3.5">
                <Link
                  href={routes.type(type)}
                  className="block font-display text-5xl leading-tight font-bold hover:text-teal md:text-[52px]"
                >
                  {tt(`${type}.name`)}
                </Link>
                {secondary === '' ? null : (
                  <p className="text-[17px] text-ink-meta">({secondary})</p>
                )}
                <p className="mt-2 mb-1.5 text-lg leading-[1.8] text-ink-2">
                  {tt(`${type}.description`)}
                </p>
                <Link
                  href={routes.type(type)}
                  className="font-bold text-teal underline underline-offset-4"
                >
                  {t('types.count', { count: shell.counts[type] ?? 0 })}
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Newest and popular */}
      <div className={`${wide} grid gap-14 pt-14 md:pt-[88px] lg:grid-cols-[1.4fr_1fr]`}>
        <section aria-labelledby="newest-title">
          <h2 id="newest-title" className="mb-2.5 font-display text-[40px] leading-tight font-bold">
            {t('newest.title')}
          </h2>
          <div className="mb-2 h-[3px] border-t-2 border-b border-t-ink border-b-rule" />
          {newest === undefined ? null : (
            <PostListItem post={newest} headingLevel={3} size="feature" />
          )}
          {restNewest.map((post) => (
            <PostListItem key={post.id} post={post} headingLevel={3} />
          ))}
          <p className="pt-3.5">
            <ArrowLink href={routes.search()}>{t('newest.all')}</ArrowLink>
          </p>
        </section>

        {data.popular.length === 0 ? null : (
          <section aria-labelledby="popular-title">
            <h2
              id="popular-title"
              className="mb-2.5 font-display text-[40px] leading-tight font-bold"
            >
              {t('popular.title')}
            </h2>
            <div className="mb-2 h-[3px] border-t-2 border-b border-t-ink border-b-rule" />
            {data.popular.map((post) => (
              <PostCompactItem key={post.id} post={post} showRating />
            ))}
            <p className="mt-2.5 text-sm text-ink-meta">{t('popular.hint')}</p>
          </section>
        )}
      </div>

      {/* Weekly quote (config; hidden when empty) */}
      {WEEKLY_QUOTE === null ? null : (
        <section
          aria-labelledby="quote-title"
          className="bg-sage mt-14 py-14 md:mt-[88px] md:py-20"
        >
          <div className={wide}>
            <h2 id="quote-title" className="mb-2.5 text-base font-bold text-teal">
              {t('quote.title')}
            </h2>
            <blockquote className="border-s-[3px] border-gold ps-6 font-display text-3xl leading-relaxed font-semibold md:text-[54px]">
              {WEEKLY_QUOTE.text}
            </blockquote>
            <p className="mt-3.5 flex flex-wrap items-center gap-3 text-[17px] text-ink-meta">
              <span>
                {t('quote.from', {
                  title: WEEKLY_QUOTE.postTitle,
                  type: joinPostTypeNames(
                    tt(`${WEEKLY_QUOTE.postType}.name`),
                    tt(`${WEEKLY_QUOTE.postType}.secondary`),
                  ),
                })}
              </span>
              <Link
                href={routes.post(WEEKLY_QUOTE.postType, WEEKLY_QUOTE.slug)}
                className="font-bold text-teal underline underline-offset-4"
              >
                {t('quote.read')}
              </Link>
            </p>
          </div>
        </section>
      )}

      {/* About and author */}
      <section aria-labelledby="about-title" className={`${wide} py-14 md:py-[88px]`}>
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-20">
          <div className="flex-1">
            <p className="font-bold text-teal">{t('about.title')}</p>
            <h2
              id="about-title"
              className="mb-2.5 font-display text-4xl leading-tight font-bold md:text-[44px]"
            >
              {t('about.heading')}
            </h2>
            <p className="mb-3 max-w-[620px] text-xl leading-loose text-ink-2 md:text-[22px]">
              {aboutText}
            </p>
            <ArrowLink href={routes.about()}>{t('about.link')}</ArrowLink>
          </div>

          {author === null ? null : (
            <div className="flex items-start gap-5 border-t-2 border-ink pt-4 lg:w-[480px] lg:flex-none">
              {author.portraitMediaId === null ? (
                <div className="flex h-[146px] w-[110px] flex-none items-center justify-center border border-rule bg-teal-tint text-ink-meta">
                  {t('author.photo')}
                </div>
              ) : (
                <Image
                  src={publicMediaPath(author.portraitMediaId)}
                  alt={author.name}
                  width={110}
                  height={146}
                  unoptimized
                  className="h-[146px] w-[110px] flex-none object-cover"
                />
              )}
              <div>
                <p className="font-bold text-teal">{t('author.label')}</p>
                <p className="font-display text-3xl leading-tight font-bold">{author.name}</p>
                {author.teamTitle === null ? null : (
                  <p className="text-ink-2">{author.teamTitle}</p>
                )}
                <p className="mt-2">
                  <ArrowLink href={routes.author(author.slug)}>{t('author.link')}</ArrowLink>
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <RoshnaBand />
    </>
  )
}
