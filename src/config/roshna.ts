export const ROSHNA = {
  url: 'https://nodefore.ir',
  logo: null as string | null,
  /** Team members shown on /roshna. Empty hides the section. Photos are paths in public/images. */
  members: [] as readonly {
    readonly name: string
    readonly role: string
    readonly photo: string | null
  }[],
} as const
