import type { Body } from '@/types/editorial'

type Stanzas = Extract<Body, { type: 'poem' }>['stanzas']

/** One line per verse line; a blank line separates stanzas. */
export function stanzasToText(stanzas: Stanzas): string {
  return stanzas.map((stanza) => stanza.lines.join('\n')).join('\n\n')
}

export function textToStanzas(text: string): Stanzas {
  return text
    .replaceAll('\r\n', '\n')
    .split(/\n(?:[ \t]*\n)+/)
    .map((block) => ({
      lines: block
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line !== ''),
    }))
    .filter((stanza) => stanza.lines.length > 0)
}
