/** How a request reaches the backend: real fetch, or the development mock. */
export type Transport = (url: URL, init: RequestInit) => Promise<Response>
