/** A starting point for the address, from the title. People can edit it freely. */
export function suggestSlug(title: string): string {
  return title
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{M}\p{N}\u200c-]+/gu, '')
    .replace(/[-\u200c]{2,}/g, '-')
    .replace(/^[-\u200c]+|[-\u200c]+$/g, '')
    .slice(0, 160)
}
