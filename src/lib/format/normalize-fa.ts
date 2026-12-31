const LETTER_MAP: Readonly<Record<string, string>> = {
  ي: 'ی',
  ى: 'ی',
  ك: 'ک',
  ة: 'ه',
  أ: 'ا',
  إ: 'ا',
  ٱ: 'ا',
  ؤ: 'و',
  ئ: 'ی',
}
const DROPPED = /[\u064B-\u065F\u0670\u0640\u200C-\u200F]/
const SPACE = /[\s\u00A0]/

function normalizeChar(char: string): string {
  if (DROPPED.test(char)) return ''
  if (SPACE.test(char)) return ' '
  const code = char.charCodeAt(0)
  if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0)
  if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660)
  return LETTER_MAP[char] ?? char.toLowerCase()
}

export function normalizeFa(text: string): string {
  let out = ''
  for (const char of text) out += normalizeChar(char)
  return out.replace(/ +/g, ' ').trim()
}

export interface TextRange {
  readonly start: number
  readonly end: number
}

export function highlightRanges(text: string, query: string): TextRange[] {
  const words = normalizeFa(query)
    .split(' ')
    .filter((word) => word.length > 0)
  if (words.length === 0) return []

  let normalized = ''
  const origin: number[] = []
  let index = 0
  for (const char of text) {
    const mapped = normalizeChar(char)
    for (let i = 0; i < mapped.length; i++) origin.push(index)
    normalized += mapped
    index += char.length
  }

  const ranges: TextRange[] = []
  for (const word of new Set(words)) {
    let from = 0
    for (;;) {
      const at = normalized.indexOf(word, from)
      if (at === -1) break
      const start = origin[at]
      const last = origin[at + word.length - 1]
      if (start !== undefined && last !== undefined) {
        const end = last + (String.fromCodePoint(text.codePointAt(last) ?? 0).length || 1)
        ranges.push({ start, end })
      }
      from = at + word.length
    }
  }

  ranges.sort((a, b) => a.start - b.start)
  const merged: TextRange[] = []
  for (const range of ranges) {
    const previous = merged[merged.length - 1]
    if (previous !== undefined && range.start <= previous.end) {
      merged[merged.length - 1] = { start: previous.start, end: Math.max(previous.end, range.end) }
    } else merged.push(range)
  }
  return merged
}

/** Persian and Arabic-Indic digits to ASCII, so number inputs accept Persian digits. */
export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .trim()
}
