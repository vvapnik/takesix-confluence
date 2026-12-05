import { ZOOM_MS } from '@takesix/react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { MAX_HEIGHT, MIN_HEIGHT } from '../../lib/source.js'

/** Two frames: the viewer lays itself out for a new size one frame later. */
const settle = () => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))

/**
 * Grows the box until the viewer stops scrolling inside it, so the macro
 * takes the room the diagram needs. The grid stretches to any height above
 * its minimum, so the box only grows: a level with a longer title may need
 * more, and no level needs less. Measured after the viewer has laid itself
 * out, and never during an animation (a scaled level inflates the scroll
 * height). Forge then resizes the macro's iframe to the new body height.
 */
export function Fit({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const element = box.current
    if (!element) return
    let height = MIN_HEIGHT
    element.style.height = `${height}px`
    let running = false
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined

    const later = () => {
      clearTimeout(timer)
      timer = setTimeout(() => void grow(), ZOOM_MS + 50)
    }

    const grow = async () => {
      if (running || !alive) return
      if (element.getAnimations({ subtree: true }).some(a => a.playState === 'running')) return later()
      running = true
      // Done after two calm readings in a row: the viewer may answer a new size late.
      for (let i = 0, calm = 0; i < 12 && calm < 2 && alive; i++) {
        await settle()
        const viewer = element.firstElementChild as HTMLElement | null
        if (!viewer) break
        const needed = Math.min(MAX_HEIGHT, viewer.scrollHeight)
        if (needed <= height) {
          calm++
          continue
        }
        calm = 0
        height = needed
        element.style.height = `${height}px`
      }
      running = false
    }

    void grow()
    later()
    void document.fonts.ready.then(later)
    const mutations = new MutationObserver(later)
    mutations.observe(element, { childList: true, subtree: true })
    window.addEventListener('resize', later)
    return () => {
      alive = false
      clearTimeout(timer)
      mutations.disconnect()
      window.removeEventListener('resize', later)
    }
  }, [])

  return <div ref={box}>{children}</div>
}
