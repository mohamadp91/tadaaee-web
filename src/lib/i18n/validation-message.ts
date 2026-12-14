/**
 * Zod schemas never carry message text. They carry a key into messages/fa/validation.json, with
 * optional parameters encoded after a pipe: `minLength|min=3`. The server action wrapper decodes
 * the key and translates it (contract section 6.3).
 */
import messages from '@messages/fa/validation.json'

export type ValidationKey = keyof typeof messages

export function isValidationKey(key: string): key is ValidationKey {
  return Object.hasOwn(messages, key)
}
export type ValidationParams = Readonly<Record<string, string | number>>

export function vKey(key: ValidationKey, params?: ValidationParams): string {
  if (params === undefined) return key
  const encoded = Object.entries(params)
    .map(([name, value]) => `${name}=${String(value)}`)
    .join(';')
  return `${key}|${encoded}`
}

export function parseVKey(
  message: string,
): { key: string; params: Record<string, string | number> } | null {
  const [key, rest] = message.split('|', 2)
  if (key === undefined || !/^[A-Za-z][A-Za-z0-9]*$/.test(key)) return null

  const params: Record<string, string | number> = {}
  if (rest !== undefined && rest !== '') {
    for (const pair of rest.split(';')) {
      const [name, value] = pair.split('=', 2)
      if (name === undefined || value === undefined) return null
      params[name] = value !== '' && !Number.isNaN(Number(value)) ? Number(value) : value
    }
  }
  return { key, params }
}
