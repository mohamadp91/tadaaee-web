/**
 * True when a request comes from a page of this site. Prefers Sec-Fetch-Site (set by browsers and
 * not forgeable by page scripts); falls back to comparing Origin with the site origin for clients
 * that do not send it. A request with neither header is refused.
 */
export function isSameOrigin(request: Request, siteOrigin: string): boolean {
  const fetchSite = request.headers.get('sec-fetch-site')
  if (fetchSite !== null) return fetchSite === 'same-origin'
  return request.headers.get('origin') === siteOrigin
}
