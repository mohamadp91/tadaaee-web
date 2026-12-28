import 'server-only'

import sanitizeHtml from 'sanitize-html'

const ALLOWED_CLASSES = ['pull-quote', 'poem-bayt', 'poem-hemistich', 'poem-free', 'footnotes']
const ID_PATTERN = /^(fn|fnref)-[A-Za-z0-9_-]{1,40}$/

export interface SanitizeOptions {
  readonly cdnOrigin: string | undefined
}

export function sanitizePostHtml(html: string, { cdnOrigin }: SanitizeOptions): string {
  const imageAllowed = (src: string): boolean =>
    (src.startsWith('/') && !src.startsWith('//')) ||
    (cdnOrigin !== undefined && src.startsWith(`${cdnOrigin}/`))

  return sanitizeHtml(html, {
    allowedTags: [
      'p',
      'br',
      'h2',
      'h3',
      'strong',
      'blockquote',
      'aside',
      'ul',
      'ol',
      'li',
      'a',
      'figure',
      'img',
      'figcaption',
      'hr',
      'sup',
      'div',
      'section',
      'span',
    ],
    allowedAttributes: {
      a: ['href', 'rel', 'id'],
      img: ['src', 'alt', 'width', 'height', 'loading', 'decoding'],
      '*': ['dir', 'id'],
    },
    allowedClasses: { '*': ALLOWED_CLASSES },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowProtocolRelative: false,
    transformTags: {
      '*': (tagName, attribs) => {
        const { id, dir, ...rest } = attribs
        return {
          tagName,
          attribs: {
            ...rest,
            ...(dir === 'rtl' || dir === 'ltr' ? { dir } : {}),
            ...(id !== undefined && ID_PATTERN.test(id) ? { id } : {}),
          },
        }
      },
      a: (tagName, attribs) => ({
        tagName,
        attribs: /^https?:/i.test(attribs.href ?? '')
          ? { ...attribs, rel: 'noopener noreferrer' }
          : attribs,
      }),
      img: (tagName, attribs) => ({
        tagName,
        attribs: imageAllowed(attribs.src ?? '')
          ? { ...attribs, loading: 'lazy', decoding: 'async' }
          : { alt: attribs.alt ?? '' },
      }),
    },
    exclusiveFilter: (frame) => frame.tag === 'img' && frame.attribs.src === undefined,
  })
}
