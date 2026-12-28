export interface MockContext {
  readonly path: string
  readonly url: URL
  readonly init: RequestInit
}

export type MockHandler = (context: MockContext) => Response | Promise<Response>
