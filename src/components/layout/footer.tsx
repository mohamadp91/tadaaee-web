import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { POST_TYPES } from '@/config/post-types'
import { routes } from '@/config/routes'
import { siteConfig } from '@/config/site'
import { currentJalaliYear } from '@/lib/format/date'
import { normalizeFa } from '@/lib/format/normalize-fa'
import type { SiteSettings } from '@/schemas/settings.schema'
import containerStyles from '@styles/layouts/container.module.css'
import styles from '@styles/layouts/footer.module.css'
export async function Footer({ contact }: { contact: SiteSettings['contact'] | null }) {
  const [t, tt, common, nav] = await Promise.all([
    getTranslations('footer'),
    getTranslations('postTypes'),
    getTranslations('common'),
    getTranslations('nav'),
  ])
  const socials = [
    { href: contact?.socials.telegram, label: t('telegram') },
    { href: contact?.socials.instagram, label: t('instagram') },
    { href: contact?.socials.eitaa, label: t('eitaa') },
  ].filter((x): x is { href: string; label: string } => x.href != null && x.href !== '')
  return (
    <footer className={styles.footer}>
      <div className={`${containerStyles.wide} grid gap-10 py-14 md:grid-cols-2 xl:grid-cols-4`}>
        <div>
          <p className="font-display text-4xl font-bold">{common('siteName')}</p>
          <p className={`${styles.muted} mt-3 max-w-xs`}>{t('about')}</p>
        </div>
        <nav aria-label={t('sections')}>
          <p className={styles.heading}>{t('sections')}</p>
          <ul>
            {POST_TYPES.map((k) => (
              <li key={k}>
                <Link href={routes.type(k)} className={styles.link}>
                  {tt(`${k}.name`)}{' '}
                  <span className={styles.muted}>&nbsp;({tt(`${k}.secondary`)})</span>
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
            ].map((x) => (
              <li key={x.href}>
                <Link href={x.href} className={styles.link}>
                  {x.text}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className={styles.heading}>{t('contact')}</p>
          <ul>
            {contact?.email && (
              <li>
                <span className={styles.muted}>{t('email')}</span>{' '}
                <a href={`mailto:${contact.email}`} dir="ltr" className={styles.link}>
                  {contact.email}
                </a>
              </li>
            )}
            {contact?.phone && (
              <li>
                <span className={styles.muted}>{t('phone')}</span>{' '}
                <a
                  href={`tel:${normalizeFa(contact.phone).replace(/\s/g, '')}`}
                  dir="ltr"
                  className={styles.link}
                >
                  {contact.phone}
                </a>
              </li>
            )}
          </ul>
          {socials.length > 0 && (
            <ul className="flex flex-wrap gap-x-4">
              {socials.map((x) => (
                <li key={x.href}>
                  <a
                    href={x.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                  >
                    {x.label}
                    <span className="sr-only"> {common('externalLink')}</span>
                  </a>
                </li>
              ))}
            </ul>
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
