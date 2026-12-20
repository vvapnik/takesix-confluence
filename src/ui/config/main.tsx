import { view } from '@forge/bridge'
import { useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { clampHeight, DEFAULT_HEIGHT, fitsHeight, MAX_HEIGHT, minify, MIN_HEIGHT, type MacroConfig } from '../../lib/source.js'
import '../common.css'
import './config.css'

function Config({ initial }: { initial: MacroConfig }) {
  const [text, setText] = useState(() => pretty(initial.json ?? ''))
  const [fit, setFit] = useState(fitsHeight(initial))
  const [height, setHeight] = useState(clampHeight(initial.height ?? DEFAULT_HEIGHT))
  const [saveError, setSaveError] = useState('')
  const file = useRef<HTMLInputElement>(null)

  // Validation of the JSON, and its size as it will be stored.
  const inline = useMemo(() => {
    if (!text.trim()) return { json: '', error: '' }
    try {
      return { json: minify(text), error: '' }
    } catch (e) {
      return { json: '', error: e instanceof Error ? e.message : String(e) }
    }
  }, [text])

  async function save() {
    const config: MacroConfig = { source: 'inline', json: inline.json, fit, height: clampHeight(height) }
    try {
      setSaveError('')
      await view.submit({ config })
    } catch (e) {
      setSaveError(`Confluence did not save the settings: ${e instanceof Error ? e.message : String(e)}`)
    }
  }

  return (
    <form
      className="config"
      onSubmit={e => {
        e.preventDefault()
        if (inline.json) void save()
      }}
    >
      <div className="field">
        <div className="row">
          <label htmlFor="json">TakeSix document</label>
          {/* Read in the browser: the file goes nowhere but into this field. */}
          <input
            ref={file}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={e => {
              const chosen = e.target.files?.[0]
              if (chosen) void chosen.text().then(setText)
              e.target.value = ''
            }}
          />
          <button type="button" onClick={() => file.current?.click()}>
            Load from file…
          </button>
        </div>
        <textarea
          id="json"
          value={text}
          spellCheck={false}
          onChange={e => setText(e.target.value)}
          placeholder='Paste a .takesix.json document, or load it from a file: { "takesix": "1.3", "title": "…", "blocks": [ … ] }'
        />
        {inline.error ? (
          <div className="message error">{inline.error}</div>
        ) : inline.json ? (
          <div className="hint">Valid. Stored in the page: {formatSize(new Blob([inline.json]).size)}.</div>
        ) : (
          <div className="hint">
            The diagram is stored in the page itself and never leaves Confluence. Make one with an AI agent and the TakeSix skill, or in the
            editor at takesix.vapnik.de/editor.
          </div>
        )}
      </div>

      <div className="field">
        <span className="label">Height</span>
        <label className="inline">
          <input type="checkbox" checked={fit} onChange={e => setFit(e.target.checked)} />
          Fit the diagram: the macro grows with each level, no scrolling inside
        </label>
        {!fit && (
          <label className="inline">
            <input
              id="height"
              type="number"
              min={MIN_HEIGHT}
              max={MAX_HEIGHT}
              step={20}
              value={height}
              onChange={e => setHeight(Number(e.target.value))}
              onBlur={() => setHeight(clampHeight(height))}
            />
            px, fixed
          </label>
        )}
      </div>

      {saveError && <div className="message error">{saveError}</div>}

      <div className="buttons">
        <button type="button" onClick={() => void view.close()}>
          Cancel
        </button>
        <button type="submit" className="primary" disabled={!inline.json}>
          Save
        </button>
      </div>
    </form>
  )
}

/** Stored JSON is minified; show it indented, or as is if it does not parse. */
function pretty(json: string): string {
  try {
    return json ? JSON.stringify(JSON.parse(json), null, 2) : ''
  } catch {
    return json
  }
}

function formatSize(bytes: number): string {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`
}

async function main() {
  await view.theme.enable()
  const context = await view.getContext()
  createRoot(document.getElementById('root')!).render(<Config initial={(context.extension.config ?? {}) as MacroConfig} />)
}

void main()
