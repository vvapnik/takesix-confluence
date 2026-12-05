// Local check of the macro body without Forge: `npm run dev`.
import { TakeSix } from '@takesix/react'
import '@takesix/react/style.css'
import { createRoot } from 'react-dom/client'
import { toDocument } from '../src/lib/source.js'
import { Fit } from '../src/ui/macro/Fit.js'
import example from './example.takesix.json?raw'

createRoot(document.getElementById('root')!).render(
  <Fit>
    <TakeSix document={toDocument(example)} menu={false} />
  </Fit>,
)
