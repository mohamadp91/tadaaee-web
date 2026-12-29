/** «name (secondary)»; types without a secondary name (others) show the name alone. */
export function joinPostTypeNames(name: string, secondary: string): string {
  return secondary === '' ? name : `${name} (${secondary})`
}
