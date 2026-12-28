import 'server-only'
import { env } from '@/config/env'
import { sanitizePostHtml } from '@/lib/security/sanitize-html'
export function SafeHtml({html,className}:{html:string;className?:string}) { const clean=sanitizePostHtml(html,{cdnOrigin:env.CDN_ORIGIN});return <div className={className} dangerouslySetInnerHTML={{__html:clean}}/> }
