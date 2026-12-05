import { describe, expect, it } from 'vitest'
import {
  clampHeight,
  DEFAULT_HEIGHT,
  fitsHeight,
  listDiagramAttachments,
  loadText,
  readAttachment,
  MAX_HEIGHT,
  minify,
  readContent,
  SourceError,
  toDocument,
  type Request,
} from '../src/lib/source.js'

const DOC = { takesix: '1.0', title: 'Test', blocks: [{ id: 'a', title: 'A', at: 'A1:B2' }] }
const page = { id: '42', type: 'page' as const }

/** A fake Confluence: path → response, and a log of the paths asked. */
function fake(routes: Record<string, () => Response>) {
  const calls: string[] = []
  const request: Request = async path => {
    calls.push(path)
    const route = routes[path]
    return route ? route() : new Response('not found', { status: 404 })
  }
  return { request, calls }
}

const json = (body: unknown) => () => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } })

describe('readContent', () => {
  it('reads a page and a blog post', () => {
    expect(readContent({ content: { id: '1', type: 'page' } })).toEqual({ id: '1', type: 'page' })
    expect(readContent({ content: { id: 7, type: 'blogpost' } })).toEqual({ id: '7', type: 'blogpost' })
  })
  it('is undefined without content', () => {
    expect(readContent({})).toBeUndefined()
    expect(readContent(undefined)).toBeUndefined()
  })
})

describe('clampHeight', () => {
  it('defaults and clamps', () => {
    expect(clampHeight(undefined)).toBe(DEFAULT_HEIGHT)
    expect(clampHeight(10)).toBe(240)
    expect(clampHeight(99999)).toBe(MAX_HEIGHT)
    expect(clampHeight(500.4)).toBe(500)
  })
})

describe('listDiagramAttachments', () => {
  it('keeps .json files, follows pagination, sorts by name', async () => {
    const { request, calls } = fake({
      '/wiki/api/v2/pages/42/attachments?limit=250': json({
        results: [
          { id: 'att2', title: 'z.takesix.json', fileSize: 10 },
          { id: 'att3', title: 'photo.png' },
        ],
        _links: { next: '/api/v2/pages/42/attachments?cursor=abc' },
      }),
      '/wiki/api/v2/pages/42/attachments?cursor=abc': json({ results: [{ id: 'att1', title: 'A.JSON' }] }),
    })
    const list = await listDiagramAttachments(request, page)
    expect(list.map(a => a.title)).toEqual(['A.JSON', 'z.takesix.json'])
    expect(calls).toHaveLength(2)
  })

  it('uses the blog post endpoint', async () => {
    const { request, calls } = fake({ '/wiki/api/v2/blogposts/9/attachments?limit=250': json({ results: [] }) })
    await listDiagramAttachments(request, { id: '9', type: 'blogpost' })
    expect(calls[0]).toContain('/blogposts/9/')
  })

  it('explains a missing permission', async () => {
    const { request } = fake({ '/wiki/api/v2/pages/42/attachments?limit=250': () => new Response('', { status: 403 }) })
    await expect(listDiagramAttachments(request, page)).rejects.toThrow(/permission/)
  })
})

describe('readAttachment', () => {
  it('downloads the named attachment', async () => {
    const { request } = fake({
      '/wiki/api/v2/pages/42/attachments?limit=250': json({ results: [{ id: 'att5', title: 'plan.takesix.json' }] }),
      '/wiki/rest/api/content/42/child/attachment/att5/download': () => new Response(JSON.stringify(DOC)),
    })
    expect(JSON.parse(await readAttachment(request, page, 'plan.takesix.json'))).toEqual(DOC)
  })

  it('says when the attachment is gone', async () => {
    const { request } = fake({ '/wiki/api/v2/pages/42/attachments?limit=250': json({ results: [] }) })
    await expect(readAttachment(request, page, 'gone.json')).rejects.toThrow(/not on this page/)
  })
})

describe('loadText', () => {
  it('returns the inline JSON', () => {
    expect(loadText({ source: 'inline', json: '{}' })).toBe('{}')
  })

  it('asks to configure an empty macro', () => {
    expect(() => loadText(undefined)).toThrow(SourceError)
    expect(() => loadText({ source: 'inline' })).toThrow(/no diagram yet/)
    expect(() => loadText({ source: 'attachment', attachment: 'x.json' })).toThrow(/no diagram yet/)
  })
})

describe('toDocument and minify', () => {
  it('accepts a valid document', () => {
    expect(toDocument(JSON.stringify(DOC)).title).toBe('Test')
    expect(minify(JSON.stringify(DOC, null, 2))).toBe(JSON.stringify(DOC))
  })
  it('lists what is wrong', () => {
    expect(() => toDocument('{ nope')).toThrow(/Invalid JSON/)
    expect(() => toDocument('{"takesix":"1.0"}')).toThrow(/cannot be shown/)
  })
})

describe('fitsHeight', () => {
  it('fits unless turned off', () => {
    expect(fitsHeight(undefined)).toBe(true)
    expect(fitsHeight({ height: 480 })).toBe(true)
    expect(fitsHeight({ fit: false, height: 480 })).toBe(false)
  })
})
