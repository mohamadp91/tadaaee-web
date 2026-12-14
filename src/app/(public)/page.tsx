import { getTranslations } from 'next-intl/server'

import { POST_TYPES } from '@/config/post-types'

/** Foundation placeholder. Branch 2 replaces it with the designed landing page. */
export default async function HomePage() {
  const common = await getTranslations('common')
  const types = await getTranslations('postTypes')

  return (
    <>
      <h1 className="text-6xl">{common('siteName')}</h1>
      <ul className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {POST_TYPES.map((type) => (
          <li key={type} className="border-t-2 border-ink pt-3">
            <h2 className="text-3xl">{types(`${type}.name`)}</h2>
            <p className="font-bold text-teal">{types(`${type}.secondary`)}</p>
            <p className="text-ink-2">{types(`${type}.description`)}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
