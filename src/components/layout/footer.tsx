import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { POST_TYPES } from '@/config/post-types'
import { routes } from '@/config/routes'
import { siteConfig } from '@/config/site'
import { currentJalaliYear } from '@/lib/format/date'
import type { SiteSettings } from '@/types/site'
import containerStyles from '@styles/layouts/container.module.css'
import styles from '@styles/layouts/footer.module.css'

export async function Footer({ settings }: { readonly settings: SiteSettings | null }) {
  const [t, tt, common, nav] = await Promise.all([
    getTranslations('footer'),
    getTranslations('postTypes'),
    getTranslations('common'),
    getTranslations('nav'),
  ])
  return (
    <footer className={styles.footer}>
      <div className={`${containerStyles.wide} grid gap-10 py-14 md:grid-cols-2 xl:grid-cols-4`}>
        <div>
          <p className="font-display text-4xl font-bold">{settings?.title ?? common('siteName')}</p>
          <p className={`${styles.muted} mt-3 max-w-xs`}>{settings?.about ?? t('about')}</p>
        </div>
        <nav aria-label={t('sections')}>
          <p className={styles.heading}>{t('sections')}</p>
          <ul>
            {POST_TYPES.map((key) => (
              <li key={key}>
                <Link href={routes.type(key)} className={styles.link}>
                  {tt(`${key}.name`)}
                  {tt(`${key}.secondary`) === '' ? null : (
                    <span className={styles.muted}> ({tt(`${key}.secondary`)})</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t('nav')}>
          <p className={styles.heading}>{t('site')}</p>
          <ul>
            {[
              { href: routes.about(), text: nav('about') },
              { href: routes.author(siteConfig.authorSlug), text: nav('author') },
              { href: routes.roshna(), text: nav('roshna') },
              { href: routes.search(), text: nav('search') },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={styles.link}>
                  {item.text}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className={styles.heading}>{t('contact')}</p>
          {settings?.socialLinks.length ? (
            <ul className="flex flex-wrap gap-x-4">
              {settings.socialLinks.map((item) => (
                <li key={`${item.platform}-${item.url}`}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                  >
                    {item.platform}
                    <span className="sr-only"> {common('externalLink')}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>{t('about')}</p>
          )}
          <div data-slot="contact-form" />
        </div>
      </div>
      <div className="border-t border-paper/20">
        <div
          className={`${containerStyles.wide} flex flex-wrap items-center justify-between gap-2 py-5 text-sm`}
        >
          <p>{t('copyright', { year: currentJalaliYear() })}</p>
          <p className={styles.muted}>{t('builtBy')}</p>
        </div>
      </div>
    </footer>
  )
}
