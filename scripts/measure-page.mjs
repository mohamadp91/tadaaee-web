/**
 * Page weight on the wire (contract section 21). Run against a running production server:
 *   npm run build && npm start        (in one terminal)
 *   npm run measure -- /ravi          (in another; default path is /)
 * It requests the page with gzip, then every script, stylesheet and preloaded font the HTML
 * references, and counts the bytes actually transferred. Exits 1 when a public-page budget from
 * section 21.1 is exceeded; pass --no-budget to only print.
 */
import http from 'node:http'
import { gunzipSync } from 'node:zlib'

const args = process.argv.slice(2)
const pagePath = args.find((arg) => arg.startsWith('/')) ?? '/'
const enforce = !args.includes('--no-budget')
const base = new URL(process.env.BASE_URL ?? 'http://localhost:3001')

/** Budgets in KB for public pages (section 21.1). */
const BUDGET = { html: 30, js: 210, css: 25, fonts: 165 }

function get(pathname) {
  return new Promise((resolve, reject) => {
    const request = http.get(
      {
        host: base.hostname,
        port: base.port,
        path: pathname,
        headers: { 'Accept-Encoding': 'gzip' },
      },
      (response) => {
        const chunks = []
        response.on('data', (chunk) => chunks.push(chunk))
        response.on('end', () => {
          const raw = Buffer.concat(chunks)
          const body = response.headers['content-encoding'] === 'gzip' ? gunzipSync(raw) : raw
          resolve({ status: response.statusCode ?? 0, wireBytes: raw.length, body })
        })
      },
    )
    request.on('error', reject)
    request.setTimeout(15_000, () => request.destroy(new Error('timeout')))
  })
}

const attr = (tag, name) => new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1]

const page = await get(pagePath)
if (page.status !== 200) {
  process.stderr.write(
    `GET ${pagePath} answered ${page.status}; is the production server running on ${base.origin}?\n`,
  )
  process.exit(2)
}
const html = page.body.toString('utf8')

const unique = (list) => [...new Set(list)]
const scripts = unique([...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]))
const styles = unique(
  [...html.matchAll(/<link\b[^>]*>/g)]
    .map((m) => m[0])
    .filter((tag) => attr(tag, 'rel') === 'stylesheet')
    .map((tag) => attr(tag, 'href')),
)
const fonts = unique(
  [...html.matchAll(/<link\b[^>]*>/g)]
    .map((m) => m[0])
    .filter((tag) => attr(tag, 'rel') === 'preload' && attr(tag, 'as') === 'font')
    .map((tag) => attr(tag, 'href')),
)

async function weigh(urls) {
  let total = 0
  for (const url of urls) total += (await get(url)).wireBytes
  return total
}

const kb = (bytes) => bytes / 1024
const rows = [
  ['HTML', page.wireBytes, 1, BUDGET.html],
  ['JavaScript', await weigh(scripts), scripts.length, BUDGET.js],
  ['CSS', await weigh(styles), styles.length, BUDGET.css],
  ['Fonts (preloaded)', await weigh(fonts), fonts.length, BUDGET.fonts],
]
const total = rows.reduce((sum, row) => sum + row[1], 0)

const line = (label, size, files, budget) =>
  `${label.padEnd(20)}${kb(size).toFixed(1).padStart(8)} KB  ${String(files).padStart(3)} file(s)  ${budget === undefined ? '' : `budget ${budget} KB  ${kb(size) <= budget ? 'ok' : 'OVER'}`}`

process.stdout.write(`${base.origin}${pagePath}\n`)
for (const row of rows) process.stdout.write(`${line(...row)}\n`)
process.stdout.write(`${line('Critical path total', total, '', undefined)}\n`)

const over = rows.filter((row) => kb(row[1]) > row[3])
if (over.length > 0 && enforce) {
  process.stderr.write(`Over budget: ${over.map((row) => row[0]).join(', ')}\n`)
  process.exit(1)
}
