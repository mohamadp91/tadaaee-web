import 'server-only'

import type { PostType } from '@/config/post-types'
import { normalizeFa } from '@/lib/format/normalize-fa'
import type { Media } from '@/schemas/media.schema'
import type { PostDetail, PublicReview } from '@/schemas/post.schema'

const AUTHORS = {
  mahan: { id: 'u1', firstName: 'ماهان', lastName: 'رستگار' },
  siavash: { id: 'u3', firstName: 'سیاوش', lastName: 'مهرجو' },
  alireza: { id: 'u4', firstName: 'علیرضا', lastName: 'خسروانی' },
} as const

const image = (id: string, file: 'a' | 'b' | 'c', alt: string, caption?: string): Media => ({
  id,
  kind: 'image',
  url: `/mock/cover-${file}.svg`,
  mimeType: 'image/svg+xml',
  sizeBytes: 600,
  alt,
  caption: caption ?? null,
  width: 1200,
  height: 630,
})

const audio: Media = {
  id: 'm-audio',
  kind: 'audio',
  url: '/mock/sample-audio.wav',
  mimeType: 'audio/wav',
  sizeBytes: 48_044,
  title: 'خوانش نویسنده',
  durationSec: 3,
  transcript: 'از وقتی پنجره را باز گذاشتم، شب‌ها دیگر مثل قبل تمام نمی‌شدند.',
}
const video: Media = {
  id: 'm-video',
  kind: 'video',
  url: '/mock/sample-video.mp4',
  mimeType: 'video/mp4',
  sizeBytes: 38_000_000,
  title: 'پشت صحنه',
  durationSec: 214,
  poster: '/mock/cover-c.svg',
}
const pdf: Media = {
  id: 'm-pdf',
  kind: 'pdf',
  url: '/mock/sample.pdf',
  mimeType: 'application/pdf',
  sizeBytes: 3_355_443,
  title: 'پنجرهٔ سوم (نسخهٔ چاپی)',
  pages: 14,
  downloadUrl: '/mock/sample.pdf',
}

const p = (text: string) => `<p>${text}</p>`
const poem = (...lines: string[]) => `<div class="poem-free">${lines.join('<br>')}</div>`

const THIRD_WINDOW = [
  p(
    'از وقتی پنجره را باز گذاشتم، شب‌ها دیگر مثل قبل تمام نمی‌شدند. چیزی از بیرون می‌آمد و روی میز می‌نشست؛ نه باد بود، نه صدا. بیشتر شبیه یادآوری بود.',
  ),
  p(
    'اتاق کوچک بود و سه پنجره داشت. دو تای اول به کوچه باز می‌شدند و همه‌چیز را همان‌طور نشان می‌دادند که هست. سومی اما همیشه نیمه‌باز بود، انگار کسی بیرون از آن منتظر باشد.',
  ),
  '<h2>ساعتی که شهر ایستاد</h2>',
  p(
    'هر شب، نزدیک نیمه‌شب، صدای شهر چند دقیقه‌ای فروکش می‌کرد. آن چند دقیقه را دوست داشتم، و از همان‌ها می‌ترسیدم.',
  ),
  '<aside class="pull-quote">پنجره همان چیزی است که ما را به بیرون وصل می‌کند و از آنچه درون ماست جدا.</aside>',
  p(
    'یک شب پرده را کنار زدم و دیدم کسی آن‌جا نیست؛ فقط چراغ کوچه بود که می‌لرزید.<sup><a id="fnref-1" href="#fn-1">۱</a></sup> همان‌جا فهمیدم که انتظار، خودش نوعی حضور است.',
  ),
  '<figure><img src="/mock/cover-b.svg" alt="نمایی از اتاق کار در شب" width="1200" height="630"><figcaption>نمایی از اتاق کار، پاییز ۱۴۰۵</figcaption></figure>',
  '<hr>',
  p('صبح که شد، پنجرهٔ سوم را بستم. نه از ترس؛ از این‌که دیگر لازم نبود باز بماند.'),
  '<section class="footnotes"><ol><li id="fn-1">چراغ کوچه را شهرداری هر سال تعویض می‌کند؛ این یکی همیشه سوسو می‌زد. <a href="#fnref-1">بازگشت</a></li></ol></section>',
].join('')

const FILLER = (title: string) =>
  [
    p(`${title} با جمله‌ای ساده آغاز می‌شود و کم‌کم به جایی می‌رسد که خواننده را با خود می‌برد.`),
    p('این نوشتهٔ نمونه برای نمایش چیدمان صفحه است؛ متن واقعی از سمت نویسنده می‌آید.'),
    '<h2>میانهٔ راه</h2>',
    p('در میانهٔ راه، همه‌چیز آهسته‌تر می‌شود و جزئیات کوچک معنا پیدا می‌کنند.'),
  ].join('')

const REVIEWS: readonly PublicReview[] = [
  {
    id: 'r1',
    name: 'سارا',
    rating: 5,
    text: 'نثرش مثل نفس کشیدن در اتاقی خلوت است؛ تا آخر نگهم داشت.',
    createdAt: '2026-11-21T09:00:00Z',
  },
  {
    id: 'r2',
    name: 'علی',
    rating: 4,
    text: 'پایان‌بندی را دوست داشتم. فقط میانه کمی کند پیش می‌رفت.',
    createdAt: '2026-11-22T18:30:00Z',
  },
  {
    id: 'r3',
    name: null,
    rating: 5,
    text: 'پنجرهٔ سوم را سه بار خواندم.',
    createdAt: '2026-11-24T07:10:00Z',
  },
]

interface Spec {
  readonly type: PostType
  readonly slug: string
  readonly title: string
  readonly subtitle?: string
  readonly author?: keyof typeof AUTHORS
  readonly contentAuthor?: string
  readonly cover?: 'a' | 'b' | 'c'
  readonly media?: readonly Media[]
  readonly day: number
  readonly rating?: readonly [number, number]
  readonly minutes?: number
  readonly html?: string
  readonly keywords?: readonly string[]
  readonly reviews?: readonly PublicReview[]
}

const stripTags = (html: string) =>
  html
    .replace(/<(br|\/p|\/h2|\/div|\/li)>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()

function build(spec: Spec, index: number): PostDetail {
  const html = spec.html ?? FILLER(spec.title)
  const plain = stripTags(html)
  const published = new Date(Date.UTC(2026, 10, 28 - spec.day, 8, index % 60)).toISOString()
  const media = spec.media ?? []
  return {
    id: `p${index + 1}`,
    type: spec.type,
    slug: spec.slug,
    title: spec.title,
    subtitle: spec.subtitle ?? null,
    excerpt: plain.slice(0, 160),
    author: AUTHORS[spec.author ?? 'mahan'],
    contentAuthor: spec.contentAuthor ?? null,
    cover: spec.cover ? image(`c${index}`, spec.cover, `تصویر شاخص «${spec.title}»`) : null,
    mediaKinds: [...new Set(media.map((item) => item.kind))],
    publishedAt: published,
    ratingAverage: spec.rating?.[0] ?? 0,
    ratingCount: spec.rating?.[1] ?? 0,
    readingMinutes: spec.minutes ?? 5,
    contentHtml: html,
    media: [...media],
    createdAt: published,
    updatedAt: published,
    seoTitle: null,
    seoDescription: null,
    seoKeywords: [...(spec.keywords ?? [])],
    reviews: [...(spec.reviews ?? [])],
  }
}

const STORIES: Spec[] = Array.from({ length: 14 }, (_, i) => ({
  type: 'ravi' as const,
  slug: `sample-story-${i + 1}`,
  title: `داستان نمونهٔ ${(i + 1).toLocaleString('fa-IR')}`,
  day: 12 + i,
  rating: [3.8 + (i % 5) / 10, 4 + i] as const,
  minutes: 4 + (i % 6),
}))

const SPECS: Spec[] = [
  {
    type: 'ravi',
    slug: 'the-third-window',
    title: 'پنجرهٔ سوم',
    subtitle: 'ساعتی که شهر بی‌صدا می‌شد، پشت پنجره چه می‌گذشت؟',
    contentAuthor: 'نرگس پاکزاد',
    cover: 'a',
    media: [audio, pdf],
    day: 1,
    rating: [4.8, 18],
    minutes: 12,
    html: THIRD_WINDOW,
    keywords: ['شب', 'خانه', 'سکوت'],
    reviews: REVIEWS,
  },
  {
    type: 'ravi',
    slug: 'letters-that-never-arrived',
    title: 'نامه‌هایی که نرسید',
    subtitle: 'پستچی‌ای که هیچ‌وقت نامه‌ها را نخواند',
    author: 'siavash',
    cover: 'c',
    day: 3,
    rating: [4.6, 32],
    minutes: 9,
  },
  {
    type: 'ravi',
    slug: 'the-clockmaker-and-the-last-clock',
    title: 'ساعت‌ساز و آخرین ساعت',
    media: [video],
    day: 5,
    rating: [4.4, 21],
    minutes: 14,
  },
  {
    type: 'ravi',
    slug: 'stairs-without-number',
    title: 'پله‌های بی‌شماره',
    day: 7,
    rating: [4.1, 12],
    minutes: 7,
  },
  {
    type: 'ravi',
    slug: 'the-man-who-tuned-clocks',
    title: 'مردی که ساعت‌ها را کوک می‌کرد',
    day: 9,
    rating: [4.0, 9],
    minutes: 6,
  },
  {
    type: 'shabzi',
    slug: 'on-reading-at-night',
    title: 'دربارهٔ خواندنِ شبانه',
    subtitle: 'یادداشتی کوتاه',
    author: 'alireza',
    cover: 'b',
    day: 2,
    rating: [4.2, 6],
    minutes: 3,
  },
  {
    type: 'shabzi',
    slug: 'a-note-on-small-lamps',
    title: 'یادداشتی دربارهٔ چراغ‌های کوچک',
    day: 11,
    rating: [3.9, 3],
    minutes: 2,
  },
  {
    type: 'daricheh',
    slug: 'in-praise-of-the-short-sentence',
    title: 'ستایش جملهٔ کوتاه',
    author: 'alireza',
    day: 4,
    rating: [4.5, 14],
    minutes: 8,
  },
  {
    type: 'daricheh',
    slug: 'an-essay-on-small-things',
    title: 'جستاری دربارهٔ چیزهای کوچک',
    day: 13,
    rating: [4.0, 5],
    minutes: 6,
  },
  {
    type: 'hezartu',
    slug: 'legend-of-the-sea-lamps',
    title: 'افسانهٔ چراغ‌های دریا',
    day: 6,
    rating: [4.3, 8],
    minutes: 10,
  },
  {
    type: 'panjareh',
    slug: 'the-invisible-witness',
    title: 'شاهدِ ناپیدا',
    subtitle: 'نقدی بر یک رمان کوتاه',
    author: 'siavash',
    cover: 'c',
    day: 8,
    rating: [4.7, 11],
    minutes: 11,
  },
  {
    type: 'qafaseh',
    slug: 'library-of-the-man-who-did-not-read',
    title: 'کتاب‌خانهٔ مردی که نخواند',
    day: 10,
    rating: [4.2, 7],
    minutes: 5,
  },
  {
    type: 'shabahang',
    slug: 'lamp',
    title: 'چراغ',
    contentAuthor: 'شاعر نمونه',
    day: 2,
    rating: [4.9, 24],
    minutes: 1,
    html: [
      poem('در اتاقِ تاریک', 'چراغی را روشن نکرده‌ام', 'تا شب', 'خودش را بشناسد.'),
      poem('پنجره باز است', 'و باد', 'هر چه را که می‌خواست', 'خاموش نکرد.'),
    ].join(''),
    keywords: ['چراغ', 'شب'],
    reviews: [
      {
        id: 'r9',
        name: 'مینا',
        rating: 5,
        text: 'کوتاه و درست.',
        createdAt: '2026-11-25T10:00:00Z',
      },
    ],
  },
  {
    type: 'shabahang',
    slug: 'night-garden',
    title: 'باغِ شب',
    contentAuthor: 'شاعر نمونه',
    day: 14,
    rating: [4.1, 6],
    minutes: 1,
    html: '<div class="poem-bayt"><div class="poem-hemistich">شب از باغ می‌آمد و بوی گل داشت</div><div class="poem-hemistich">دلم هم به این بوی بی‌حاصل افتاد</div></div>',
  },
  {
    type: 'karaneh',
    slug: 'a-letter-from-another-shore',
    title: 'نامه‌ای از ساحلی دیگر',
    contentAuthor: 'نویسندهٔ نمونه',
    day: 15,
    rating: [4.0, 4],
    minutes: 7,
    html: `${p('ترجمهٔ یک نامهٔ کوتاه از زبان اصلی.')}<p dir="ltr">Dear friend, the sea has not changed, only the way we look at it.</p>`,
  },
  ...STORIES,
]

export const POSTS: readonly PostDetail[] = SPECS.map(build)

export const SLUG_HISTORY: Readonly<Record<string, string>> = {
  'ravi/old-third-window': 'the-third-window',
}

export const plainTextOf = (post: PostDetail): string =>
  normalizeFa(`${post.title} ${stripTags(post.contentHtml)}`)
