import { view } from '@forge/bridge'
import { TakeSix, type TakeSixDocument, type Theme } from '@takesix/react'
import '@takesix/react/style.css'
import { createRoot } from 'react-dom/client'
import { clampHeight, fitsHeight, loadText, SourceError, toDocument, type MacroConfig } from '../../lib/source.js'
import '../common.css'
import { Fit } from './Fit.js'

function Macro({ config, document, theme }: { config: MacroConfig; document: TakeSixDocument; theme: Theme }) {
  // No menu: its "Open in editor" link carries the whole diagram to takesix.vapnik.de,
  // and this app keeps every byte inside Confluence.
  const viewer = <TakeSix document={document} theme={theme} menu={false} />
  return fitsHeight(config) ? <Fit>{viewer}</Fit> : <div style={{ height: clampHeight(config.height) }}>{viewer}</div>
}

function Message({ text }: { text: string }) {
  return <div className="message error">{text}</div>
}

async function main() {
  await view.theme.enable()
  const context = await view.getContext()
  const config = (context.extension.config ?? {}) as MacroConfig
  const colorMode = context.theme?.colorMode
  const theme: Theme = colorMode === 'dark' || colorMode === 'light' ? colorMode : 'auto'
  const root = createRoot(document.getElementById('root')!)
  try {
    root.render(<Macro config={config} document={toDocument(loadText(config))} theme={theme} />)
  } catch (e) {
    root.render(<Message text={e instanceof SourceError ? e.message : `Could not show the diagram: ${e instanceof Error ? e.message : String(e)}`} />)
  }
}

void main()
