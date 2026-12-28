import { useCallback, useEffect, useRef, useState } from 'react'

export function useSound() {
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem('sfx') !== 'off' } catch { return true }
  })
  const context = useRef<AudioContext | null>(null)
  const active = useRef(enabled)
  const play = useCallback((kind: 'navigate' | 'toggle' | 'key' | 'click') => {
    if (!active.current || !window.AudioContext || document.hidden) return
    if (kind === 'key' && !context.current) return
    const audio = context.current ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
    const notes = { navigate: [420, 650, 890], toggle: [740, 980], key: [920], click: [620] }
    notes[kind].forEach((frequency, i) => {
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      const start = audio.currentTime + i * .038
      const duration = kind === 'key' ? .018 : .065
      oscillator.type = 'triangle'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(kind === 'key' ? .012 : .04, start + .003)
      gain.gain.exponentialRampToValueAtTime(.0001, start + duration)
      oscillator.connect(gain).connect(audio.destination)
      oscillator.start(start)
      oscillator.stop(start + duration)
    })
  }, [])
  function toggle() {
    active.current = !active.current
    setEnabled(active.current)
    try { localStorage.setItem('sfx', active.current ? 'on' : 'off') } catch { /* private storage */ }
    play('toggle')
  }
  useEffect(() => () => { void context.current?.close(); context.current = null }, [])
  return { enabled, toggle, play }
}

export type PlaySound = ReturnType<typeof useSound>['play']
