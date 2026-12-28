import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { PlaySound } from './useSound'

export const pages = ['home', 'about', 'projects', 'skills', 'experience', 'contact'] as const
export type Page = typeof pages[number]
export type Navigate = (page: Page) => void
const motion = matchMedia('(prefers-reduced-motion: reduce)')
function subscribe(fn: () => void) {
  motion.addEventListener('change', fn)
  return () => motion.removeEventListener('change', fn)
}
export const useReducedMotion = () => useSyncExternalStore(subscribe, () => motion.matches)
const currentPage = () => Math.max(0, pages.findIndex(page => '#' + page === location.hash))

export function useNavigation(play: PlaySound) {
  const [index, setIndex] = useState(currentPage)
  const active = useRef(index)
  const [open, setOpen] = useState(false)
  const go = useCallback((next: number, historyEvent = false) => {
    setOpen(false)
    if (!pages[next] || next === active.current) return
    active.current = next
    if (!historyEvent) {
      history.pushState(null, '', '#' + pages[next])
      play('navigate')
    }
    setIndex(next)
  }, [play])
  const navigate: Navigate = page => go(pages.indexOf(page))
  useEffect(() => {
    const onHistory = () => go(currentPage(), true)
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey ||
        (e.target as HTMLElement).closest('input,textarea,select,[contenteditable=true],dialog')) return
      if (e.key === 'Escape' && open) {
        setOpen(false)
        document.querySelector<HTMLButtonElement>('.menu')?.focus()
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        go(active.current + (e.key === 'ArrowRight' ? 1 : -1))
      }
    }
    let accumulated = 0, lastWheel = 0, locked = false
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || open || document.querySelector('dialog[open]')) return
      const delta = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX
      if (!delta || (!e.shiftKey && Math.abs(delta) < Math.abs(e.deltaY)*1.35)) return
      e.preventDefault()
      if (e.timeStamp-lastWheel > 170 || delta*accumulated < 0) {
        accumulated = 0
        locked = false
      }
      lastWheel = e.timeStamp
      accumulated += delta * (e.deltaMode === 1 ? 16 : 1)
      if (!locked && Math.abs(accumulated) > 42) {
        locked = true
        go(active.current + Math.sign(delta))
      }
    }
    let origin: Touch | undefined
    function start(e: TouchEvent) {
      origin = e.touches.length === 1 && !(e.target as HTMLElement).closest('header,dialog,.scrollbar') ? e.touches[0] : undefined
    }
    function move(e: TouchEvent) {
      if (!origin) return
      const dx = Math.abs(e.touches[0].clientX - origin.clientX)
      const dy = Math.abs(e.touches[0].clientY - origin.clientY)
      if (e.touches.length > 1 || (dy > 10 && dy > dx)) origin = undefined
    }
    function end(e: TouchEvent) {
      if (!origin) return
      const dx = origin.clientX - e.changedTouches[0].clientX
      const dy = origin.clientY - e.changedTouches[0].clientY
      if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.6)) go(active.current + Math.sign(dx))
      origin = undefined
    }
    const desktop = matchMedia('(min-width:769px)')
    const close = () => setOpen(false)
    desktop.addEventListener('change', close)
    window.addEventListener('popstate', onHistory)
    window.addEventListener('keydown', onKey)
    window.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('touchstart', start, { passive: true })
    window.addEventListener('touchmove', move, { passive: true })
    window.addEventListener('touchend', end)
    return () => {
      desktop.removeEventListener('change', close)
      window.removeEventListener('popstate', onHistory)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('touchstart', start)
      window.removeEventListener('touchmove', move)
      window.removeEventListener('touchend', end)
    }
  }, [go, open])
  return { index, navigate, open, setOpen }
}
