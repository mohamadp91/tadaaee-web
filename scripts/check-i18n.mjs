/**
 * Message catalog check (contract section 6.4). Not a test: a fast static scan that fails when
 *   1. a namespace file and src/i18n/namespaces.ts disagree,
 *   2. a key used in code is missing from its namespace,
 *   3. a namespace has keys no code uses,
 *   4. a locale's keys or {placeholders} differ from the default locale's.
 * Plain Node, no dependencies. Dynamic keys such as t(`${type}.name`) count as used by pattern.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = process.cwd()
const messagesDir = join(root, 'messages')
const srcDir = join(root, 'src')
const DEFAULT_LOCALE = 'fa'
const problems = []
const fail = (message) => problems.push(message)

/* ---------- catalogs ---------- */

function flatten(value, prefix, out, where) {
  for (const [key, inner] of Object.entries(value)) {
    const path = prefix === '' ? key : `${prefix}.${key}`
    if (typeof inner === 'string') out.set(path, inner)
    else if (inner !== null && typeof inner === 'object' && !Array.isArray(inner)) {
      flatten(inner, path, out, where)
    } else fail(`${where}: "${path}" must be a string or an object`)
  }
}

function placeholders(text) {
  const names = new Set()
  for (const match of text.matchAll(/\{\s*([A-Za-z_]\w*)\s*[,}]/g)) names.add(match[1])
  return [...names].sort().join(',')
}

const locales = readdirSync(messagesDir).filter((entry) =>
  statSync(join(messagesDir, entry)).isDirectory(),
)
if (!locales.includes(DEFAULT_LOCALE)) fail(`messages/${DEFAULT_LOCALE} is missing`)

const catalogs = new Map() // locale -> Map(namespace -> Map(key -> text))
for (const locale of locales) {
  const byNamespace = new Map()
  for (const file of readdirSync(join(messagesDir, locale)).filter((f) => f.endsWith('.json'))) {
    const namespace = file.slice(0, -'.json'.length)
    const where = `messages/${locale}/${file}`
    let json
    try {
      json = JSON.parse(readFileSync(join(messagesDir, locale, file), 'utf8'))
    } catch (error) {
      fail(`${where}: invalid JSON (${error.message})`)
      continue
    }
    const flat = new Map()
    flatten(json, '', flat, where)
    byNamespace.set(namespace, flat)
  }
  catalogs.set(locale, byNamespace)
}

const registrySource = readFileSync(join(srcDir, 'i18n', 'namespaces.ts'), 'utf8')
const registryMatch = /NAMESPACES\s*=\s*\[([^\]]*)\]/.exec(registrySource)
const registry = registryMatch ? [...registryMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : []
if (registry.length === 0) fail('src/i18n/namespaces.ts: could not read NAMESPACES')

const defaultCatalog = catalogs.get(DEFAULT_LOCALE) ?? new Map()
for (const namespace of registry) {
  if (!defaultCatalog.has(namespace))
    fail(
      `namespace "${namespace}" is registered but messages/${DEFAULT_LOCALE}/${namespace}.json is missing`,
    )
}
for (const namespace of defaultCatalog.keys()) {
  if (!registry.includes(namespace))
    fail(
      `messages/${DEFAULT_LOCALE}/${namespace}.json exists but "${namespace}" is not in src/i18n/namespaces.ts`,
    )
}

for (const [locale, byNamespace] of catalogs) {
  if (locale === DEFAULT_LOCALE) continue
  for (const [namespace, base] of defaultCatalog) {
    const other = byNamespace.get(namespace)
    if (!other) {
      fail(`messages/${locale}/${namespace}.json is missing`)
      continue
    }
    for (const [key, text] of base) {
      const translated = other.get(key)
      if (translated === undefined) fail(`${locale}.${namespace}: missing key "${key}"`)
      else if (placeholders(translated) !== placeholders(text)) {
        fail(
          `${locale}.${namespace}.${key}: placeholders differ from ${DEFAULT_LOCALE} ({${placeholders(text)}} vs {${placeholders(translated)}})`,
        )
      }
    }
    for (const key of other.keys())
      if (!base.has(key))
        fail(`${locale}.${namespace}: extra key "${key}" not in ${DEFAULT_LOCALE}`)
  }
}

/* ---------- code usage ---------- */

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (/\.(ts|tsx)$/.test(entry) && !entry.endsWith('.d.ts')) out.push(full)
  }
  return out
}

const used = new Map() // "ns.key" -> first file
const patterns = [] // { regex, source }
const markUsed = (key, file) => {
  if (!used.has(key)) used.set(key, file)
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function recordKey(namespace, raw, file) {
  if (raw.includes('${')) {
    const source = raw
      .split(/\$\{[^}]*\}/)
      .map(escapeRegex)
      .join('.+')
    patterns.push({
      regex: new RegExp(`^${escapeRegex(namespace)}\\.${source}$`),
      source: `${namespace}.${raw}`,
      file,
    })
  } else markUsed(`${namespace}.${raw}`, file)
}

for (const file of walk(srcDir)) {
  const text = readFileSync(file, 'utf8')
  const shown = relative(root, file)

  if (/\b(?:getTranslations|useTranslations)\(\s*\)/.test(text)) {
    fail(`${shown}: getTranslations()/useTranslations() needs a namespace so keys can be checked`)
  }

  // const t = [await] getTranslations('ns') | getTranslations({ ..., namespace: 'ns' }) | useTranslations('ns')
  const binding =
    /(?:const|let)\s+(\w+)\s*=\s*(?:await\s+)?(?:getTranslations|useTranslations)\(\s*(?:'([^']+)'|\{[^}]*namespace:\s*'([^']+)'[^}]*\})\s*\)/g
  const translators = [...text.matchAll(binding)].map(([, variable, ns1, ns2]) => [
    variable,
    ns1 ?? ns2,
  ])

  // const [t, common] = await Promise.all([getTranslations('media'), getTranslations('common')])
  // Keep the variable-to-namespace pairing so calls in batched server components are checked too.
  const tupleBinding = /(?:const|let)\s*\[([^\]]+)\]\s*=\s*await\s+Promise\.all\(\[([\s\S]*?)\]\)/g
  for (const [, variables, expressions] of text.matchAll(tupleBinding)) {
    const names = variables.split(',').map((name) => name.trim())
    const namespaces = [
      ...expressions.matchAll(/(?:getTranslations|useTranslations)\(\s*'([^']+)'\s*\)/g),
    ].map(([, namespace]) => namespace)
    for (let index = 0; index < Math.min(names.length, namespaces.length); index++) {
      if (/^\w+$/.test(names[index])) translators.push([names[index], namespaces[index]])
    }
  }

  for (const [variable, namespace] of translators) {
    const call = new RegExp(
      `\\b${variable}(?:\\.(?:rich|raw|markup|has))?\\(\\s*(?:'([^']+)'|\`([^\`]*)\`|([^'\`\\s)][^,)]*))`,
      'g',
    )
    for (const use of text.matchAll(call)) {
      const [, literal, template, expression] = use
      if (literal !== undefined) recordKey(namespace, literal, shown)
      else if (template !== undefined) recordKey(namespace, template, shown)
      else if (expression !== undefined && expression.startsWith('/* i18n-dynamic */')) continue
      else if (expression !== undefined)
        fail(
          `${shown}: ${variable}(${expression}) uses a non-literal key; use a literal or a template with a literal suffix`,
        )
    }
  }

  // validation message keys: vKey('required', ...)
  for (const match of text.matchAll(/\bvKey\(\s*'([^']+)'/g))
    markUsed(`validation.${match[1]}`, shown)

  // direct JSON imports: import errors from '@messages/fa/errors.json'; errors.page.errorTitle
  for (const match of text.matchAll(/import\s+(\w+)\s+from\s+'@messages\/[^/]+\/([^']+)\.json'/g)) {
    const [, name, namespace] = match
    for (const use of text.matchAll(
      new RegExp(`(?<![\\w./@-])${name}((?:\\.[A-Za-z_]\\w*)+)`, 'g'),
    )) {
      markUsed(`${namespace}${use[1]}`, shown)
    }
  }
}

const defaultKeys = []
for (const [namespace, flat] of defaultCatalog)
  for (const key of flat.keys()) defaultKeys.push(`${namespace}.${key}`)
const defaultKeySet = new Set(defaultKeys)

for (const [key, file] of used) {
  if (!defaultKeySet.has(key)) fail(`${file}: key "${key}" is not in messages/${DEFAULT_LOCALE}`)
}
for (const { regex, source, file } of patterns) {
  if (!defaultKeys.some((key) => regex.test(key)))
    fail(`${file}: dynamic key pattern "${source}" matches no message`)
}
for (const key of defaultKeys) {
  const isUsed = used.has(key) || patterns.some(({ regex }) => regex.test(key))
  if (!isUsed) fail(`unused key: ${key}`)
}

/* ---------- report ---------- */

if (problems.length > 0) {
  process.stderr.write(
    `i18n check failed (${problems.length}):\n${problems.map((p) => `  - ${p}`).join('\n')}\n`,
  )
  process.exit(1)
}
process.stdout.write(
  `i18n check passed: ${defaultKeys.length} keys in ${registry.length} namespaces, ${locales.length} locale(s)\n`,
)
