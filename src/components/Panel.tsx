import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Page } from '../hooks/useNavigation'

interface Props {
  page: Page
  active: boolean
  children: ReactNode
}

export function Panel({page, active, children}: Props) {
  const panel = useRef<HTMLElement>(null)
  const thumb = useRef<HTMLSpanElement>(null)
  const [scrollable, setScrollable] = useState(false)
  const wasActive = useRef(active)
  useLayoutEffect(() => {
    if (active && !wasActive.current) panel.current?.focus({ preventScroll: true })
    wasActive.current = active
  }, [active])
  useEffect(() => {
    const el = panel.current!
    function update() {
      const range = el.scrollHeight - el.clientHeight
      setScrollable(range > 1)
      if (thumb.current && range) thumb.current.style.top = 'calc((100% - 38px) * ' + el.scrollTop/range + ')'
    }
    const resize = new ResizeObserver(update)
    resize.observe(el)
    resize.observe(el.firstElementChild!)
    el.addEventListener('scroll', update, { passive: true })
    update()
    return () => { resize.disconnect(); el.removeEventListener('scroll', update) }
  }, [scrollable])
  const step = (direction: number) => panel.current?.scrollBy({ top: direction * panel.current.clientHeight * .65 })
  function seek(track: HTMLElement, y: number) {
    const el = panel.current!
    const ratio = (y - track.getBoundingClientRect().top - 19) / (track.clientHeight - 38)
    el.scrollTop = ratio * (el.scrollHeight - el.clientHeight)
  }
  return <div className="slide" inert={!active}>
    <section className={'panel ' + page} aria-label={page} tabIndex={-1} ref={panel}>{children}</section>
    {scrollable && <div className="scrollbar">
      <button onClick={() => step(-1)} aria-label="Scroll up">^</button>
      <div className="rail" onPointerDown={e => {
        e.currentTarget.setPointerCapture(e.pointerId)
        seek(e.currentTarget, e.clientY)
      }} onPointerMove={e => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e.currentTarget, e.clientY)
      }}><span ref={thumb} /></div>
      <button onClick={() => step(1)} aria-label="Scroll down">v</button>
    </div>}
  </div>
}
