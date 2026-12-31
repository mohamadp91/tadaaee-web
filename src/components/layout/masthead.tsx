import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import SearchIcon from '@/assets/icons/search.svg'
import { NAV_PINNED_TYPES } from '@/config/nav'
import { POST_TYPES } from '@/config/post-types'
import { routes } from '@/config/routes'
import type { PostCounts } from '@/types/shell'
import styles from '@styles/layouts/masthead.module.css'
import containerStyles from '@styles/layouts/container.module.css'
import { MobileMenu, NavLink, SectionsMenu, type NavLabels, type NavTypeItem } from './nav-menu'
export async function Masthead({
  counts,
  siteTitle,
}: {
  counts: PostCounts
  siteTitle?: string | undefined
}) {
  const [t, tt, common] = await Promise.all([
    getTranslations('nav'),
    getTranslations('postTypes'),
    getTranslations('common'),
  ])
  const items: NavTypeItem[] = POST_TYPES.map((key) => ({
    key,
    name: tt(`${key}.name`),
    secondary: tt(`${key}.secondary`),
    description: tt(`${key}.description`),
    countText: counts[key] === undefined ? null : t('panelCount', { count: counts[key] }),
    href: routes.type(key),
    pinned: NAV_PINNED_TYPES.includes(key),
  }))
  const labels: NavLabels = {
    sections: t('sections'),
    sectionsHint: t('sectionsHint', { count: POST_TYPES.length }),
    pinned: t('pinned'),
    allPosts: t('allPosts'),
    openMenu: t('openMenu'),
    closeMenu: t('closeMenu'),
    about: t('about'),
    search: t('search'),
    author: t('author'),
    roshna: t('roshna'),
    moreLinks: t('moreLinks'),
    primary: t('primary'),
  }
  return (
    <header className="relative bg-paper">
      <div className={containerStyles.wide}>
        <div className={styles.bar}>
          <Link href={routes.home()} className={styles.wordmark} aria-label={t('home')}>
            {siteTitle ?? common('siteName')}
          </Link>
          <nav aria-label={t('primary')} className="hidden flex-1 items-center gap-7 md:flex">
            <div className="hidden flex-1 items-center gap-7 lg:flex">
              {items
                .filter((i) => i.pinned)
                .map((i) => (
                  <NavLink
                    key={i.key}
                    href={i.href}
                    className={styles.link}
                    currentClassName={styles.current}
                  >
                    <span className={styles.linkName}>{i.name}</span>
                    {i.secondary === '' ? null : (
                      <span className={styles.linkSecondary}>({i.secondary})</span>
                    )}
                  </NavLink>
                ))}
            </div>
            <div className="ms-auto flex items-center gap-7">
              <SectionsMenu items={items} labels={labels} />
              <NavLink
                href={routes.about()}
                className={styles.link}
                currentClassName={styles.current}
              >
                <span className={styles.linkName}>{labels.about}</span>
              </NavLink>
              <NavLink
                href={routes.search()}
                className={styles.link}
                currentClassName={styles.current}
              >
                <span className={styles.linkName}>{labels.search}</span>
              </NavLink>
            </div>
          </nav>
          <div className="ms-auto flex items-center md:hidden">
            <Link
              href={routes.search()}
              aria-label={labels.search}
              className="inline-flex size-11 items-center justify-center"
            >
              <SearchIcon aria-hidden="true" className="size-6" />
            </Link>
            <MobileMenu items={items} labels={labels} />
          </div>
        </div>
      </div>
    </header>
  )
}
