/** What a Server Action returns to the browser. Actions never throw to the client. */
export interface ActionError {
  readonly code: string
  /** For source 'api' the backend's text; for source 'app' text already resolved from errors.json. */
  readonly message: string
  readonly source: 'api' | 'app'
  readonly fieldErrors?: Readonly<Record<string, readonly string[]>>
}

export type ActionResult<T> =
  { readonly ok: true; readonly data: T } | { readonly ok: false; readonly error: ActionError }

export const succeed = <T>(data: T): ActionResult<T> => ({ ok: true, data })
export const failWith = (error: ActionError): ActionResult<never> => ({ ok: false, error })
