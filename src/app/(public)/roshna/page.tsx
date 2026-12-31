import type { Metadata } from 'next'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import { ROSHNA } from '@/config/roshna'
import containerStyles from '@styles/layouts/container.module.css'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('roshna')
  return { title: t('title'), description: t('seoDescription') }
}

export default async function RoshnaPage() {
  const t = await getTranslations('roshna')
  return (
    <article className={`${containerStyles.wide} py-14 md:pb-24`}>
      <header className="flex flex-col items-start gap-8 md:flex-row md:items-center md:gap-10">
        {ROSHNA.logo === null ? null : (
          <Image
            src={ROSHNA.logo}
            alt={t('logoAlt')}
            width={180}
            height={180}
            unoptimized
            priority
          />
        )}
        <div>
          <p className="font-bold text-teal">{t('kicker')}</p>
          <h1 className="font-display text-6xl leading-tight font-bold md:text-[112px]">
            {t('title')}
          </h1>
          <p className="text-2xl text-ink-2">{t('subtitle')}</p>
        </div>
      </header>

      <div className="mt-7 flex max-w-[640px] flex-col gap-3 text-xl text-pretty">
        <p>{t('intro.first')}</p>
        <p>{t('intro.second')}</p>
      </div>
      <p className="mt-5">
        <a
          href={ROSHNA.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-teal underline underline-offset-4"
        >
          {t('visit')}
          <span className="sr-only"> ({t('opensNewTab')})</span>
        </a>
      </p>

      {ROSHNA.members.length === 0 ? null : (
        <section aria-labelledby="members-title" className="mt-12">
          <h2
            id="members-title"
            className="mb-2.5 font-display text-[40px] leading-tight font-bold"
          >
            {t('members')}
          </h2>
          <div className="mb-4 h-[3px] border-t-2 border-b border-t-ink border-b-rule" />
          <ul className="flex flex-wrap gap-4">
            {ROSHNA.members.map((member) => (
              <li key={member.name} className="w-[216px]">
                {member.photo === null ? null : (
                  <Image
                    src={member.photo}
                    alt={member.name}
                    width={216}
                    height={216}
                    unoptimized
                    className="aspect-square w-full object-cover"
                  />
                )}
                <p className="mt-2 font-bold">{member.name}</p>
                <p className="text-ink-2">{member.role}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
