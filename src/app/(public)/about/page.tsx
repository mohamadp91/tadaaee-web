import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { buildMetadata } from '@/lib/seo/metadata'
import { DoubleRule } from '@/components/ui/double-rule'
import { POST_TYPES } from '@/config/post-types'
import { routes } from '@/config/routes'
import { joinPostTypeNames } from '@/lib/i18n/post-type-label'
import containerStyles from '@styles/layouts/container.module.css'

export async function generateMetadata(): Promise<Metadata> {
  const [t] = await Promise.all([getTranslations('about')])
  return buildMetadata({ title: t('title'), description: t('lead'), path: routes.about() })
}

export default async function AboutPage() {
  const [t, tt] = await Promise.all([getTranslations('about'), getTranslations('postTypes')])
  const paragraphs: string[] = []
  return (
    <>
      <DoubleRule />
      <article className={`${containerStyles.wide} pt-14 pb-24`}>
        <p className="font-bold text-teal">{t('title')}</p>
        <h1 className="mt-2 mb-7 font-display text-6xl leading-[1.15] font-bold md:text-[112px]">
          {t('title')}
        </h1>
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-20">
          <div className="flex flex-col gap-4 text-xl leading-loose lg:w-[640px] lg:flex-none">
            <p className="text-2xl text-pretty">{t('lead')}</p>
            {(paragraphs.length > 0 ? paragraphs : [t('body')]).map((paragraph, index) => (
              <p key={index} className="text-pretty">
                {paragraph}
              </p>
            ))}
          </div>
          <section aria-labelledby="sections-title" className="flex-1">
            <h2
              id="sections-title"
              className="mb-2.5 font-display text-[34px] leading-tight font-bold"
            >
              {t('sections')}
            </h2>
            <div className="mb-2 h-[3px] border-t-2 border-b border-t-ink border-b-rule" />
            <ul>
              {POST_TYPES.map((type) => (
                <li key={type} className="border-b border-rule py-3">
                  <Link href={routes.type(type)} className="font-bold text-teal hover:underline">
                    {joinPostTypeNames(tt(`${type}.name`), tt(`${type}.secondary`))}
                  </Link>
                  <p className="text-ink-2">{tt(`${type}.description`)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </article>
    </>
  )
}
