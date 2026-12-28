import 'server-only'

export function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  // eslint-disable-next-line react/no-danger -- JSON is escaped to prevent closing the script element
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
