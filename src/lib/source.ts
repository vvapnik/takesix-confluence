import { formatIssues, parseDocument, type TakeSixDocument } from '@takesix/core'

/**
 * What the macro stores in Confluence (`context.extension.config`).
 * Forge allows only plain JSON values here: no null, no nested arrays.
 */
export type MacroConfig = {
  /** Where the diagram comes from. Only 'inline' for now; missing in a macro that was never configured. */
  source?: 'attachment' | 'inline'
  /** File name of an attachment on the same page, for `source: 'attachment'` (not read yet). */
  attachment?: string
  /** The document itself as minified JSON text. */
  json?: string
  /** The macro grows to fit the diagram. Missing means true; false uses `height`. */
  fit?: boolean
  /** Fixed height of the diagram on the page, in pixels, when `fit` is false. */
  height?: number
}

export function fitsHeight(config: MacroConfig | undefined): boolean {
  return config?.fit !== false
}

export const DEFAULT_HEIGHT = 480
export const MIN_HEIGHT = 240
export const MAX_HEIGHT = 1600

/** The page or blog post the macro sits on. */
export type Content = { id: string; type: 'page' | 'blogpost' }

/** `requestConfluence` from @forge/bridge, or a fake in tests. */
export type Request = (path: string, init?: RequestInit) => Promise<Response>

export type Attachment = { id: string; title: string; fileSize?: number }

/** Why there is no diagram: a message for the person looking at the page. */
export class SourceError extends Error {}

export function clampHeight(value: unknown): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : DEFAULT_HEIGHT
  return Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, n))
}

/** Reads the macro's content from `context.extension.content`. */
export function readContent(extension: Record<string, unknown> | undefined): Content | undefined {
  const content = extension?.content as { id?: unknown; type?: unknown } | undefined
  if (!content || (typeof content.id !== 'string' && typeof content.id !== 'number')) return undefined
  return { id: String(content.id), type: content.type === 'blogpost' ? 'blogpost' : 'page' }
}

export function isDiagramFile(name: string): boolean {
  return name.toLowerCase().endsWith('.json')
}

/** Every attachment of the page whose name ends in `.json`, following pagination. */
export async function listDiagramAttachments(request: Request, content: Content): Promise<Attachment[]> {
  const found: Attachment[] = []
  let path: string | undefined = `/wiki/api/v2/${content.type === 'blogpost' ? 'blogposts' : 'pages'}/${encodeURIComponent(content.id)}/attachments?limit=250`
  while (path) {
    const response = await request(path, { headers: { Accept: 'application/json' } })
    if (!response.ok) throw new SourceError(httpMessage(response.status, 'list the attachments of this page'))
    const body = (await response.json()) as { results?: Attachment[]; _links?: { next?: string } }
    for (const a of body.results ?? []) if (isDiagramFile(a.title)) found.push({ id: a.id, title: a.title, fileSize: a.fileSize })
    path = nextPath(body._links?.next)
  }
  return found.sort((a, b) => a.title.localeCompare(b.title))
}

/** `_links.next` comes without the `/wiki` prefix on some endpoints. */
function nextPath(next: string | undefined): string | undefined {
  if (!next) return undefined
  return next.startsWith('/wiki/') ? next : `/wiki${next.startsWith('/') ? '' : '/'}${next}`
}

/** Downloads the text of the named attachment of the page. */
export async function readAttachment(request: Request, content: Content, name: string): Promise<string> {
  const attachments = await listDiagramAttachments(request, content)
  const attachment = attachments.find(a => a.title === name)
  if (!attachment) throw new SourceError(`The attachment “${name}” is not on this page. Attach it again or pick another file in the macro settings.`)
  const response = await request(
    `/wiki/rest/api/content/${encodeURIComponent(content.id)}/child/attachment/${encodeURIComponent(attachment.id)}/download`,
  )
  if (!response.ok) throw new SourceError(httpMessage(response.status, `download “${name}”`))
  return response.text()
}

/**
 * Text of the diagram as the config describes it. This version reads only
 * inline JSON: attachments need the read:attachment:confluence scope, which
 * it does not ask for (listDiagramAttachments and readAttachment wait for it).
 */
export function loadText(config: MacroConfig | undefined): string {
  if (config?.json) return config.json
  throw new SourceError('This macro has no diagram yet. Open its settings and paste a .takesix.json document.')
}

/** Parses and validates; the error lists what is wrong with the document. */
export function toDocument(text: string): TakeSixDocument {
  const result = parseDocument(text)
  if (result.ok) return result.document
  throw new SourceError(`This diagram cannot be shown:\n${formatIssues(result.issues.filter(i => i.severity === 'error'))}`)
}

/** Minified JSON text of a valid document, for `config.json`. */
export function minify(text: string): string {
  return JSON.stringify(toDocument(text))
}

function httpMessage(status: number, action: string): string {
  if (status === 401 || status === 403) return `You do not have permission to ${action}.`
  if (status === 404) return `Could not ${action}: not found.`
  return `Could not ${action} (HTTP ${status}).`
}
