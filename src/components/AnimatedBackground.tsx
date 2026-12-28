import { useEffect, useRef } from 'react'

const tokens = [
  'code', 'build', 'test', 'debug', 'push', 'merge', 'run', 'commit', 'init',
  'async', 'await', 'return', 'const', 'if', 'for', 'class', 'void',
  '</>', '{}', '=>', '[]', '++', '&&', '!=', '()', '01', '#', '::', '...', '0x', '/* */',
]

export function AnimatedBackground({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let width = 0, height = 0, time = 0, last = 0, frame = 0, disposed = false
    const random = Math.random
    // Offscreen glyphs keep text shaping out of the animation loop.
    function makeGlyph() {
      const token = tokens[Math.floor(random()*tokens.length)]
      const glyph = document.createElement('canvas')
      glyph.width = 24 * token.length + 10
      glyph.height = 56
      const pen = glyph.getContext('2d')!
      pen.font = '600 40px "JetBrains Mono", monospace'
      pen.textAlign = 'center'
      pen.fillStyle = 'white'
      pen.fillText(token, glyph.width/2, 42)
      const scale = (.29 + random() * .16) * (width < 600 ? .86 : 1)
      return {glyph, x: random(), y: random(), dx: random()*8-4, dy: random()*10-5,
        w: glyph.width*scale, h: glyph.height*scale,
        period: 4+random()*7, phase: random()*6.28, peak: .26+random()*.5 }
    }
    let particles: ReturnType<typeof makeGlyph>[] = []
    function draw(delta: number) {
      time += delta
      ctx.clearRect(0,0,width,height)
      for (const p of particles) {
        p.x = (p.x + p.dx * delta / (width+p.w) + 1) % 1
        p.y = (p.y + p.dy * delta / (height+p.h) + 1) % 1
        ctx.globalAlpha = (.55 + .45 * Math.cos(time * 6.28 / p.period + p.phase)) * p.peak
        ctx.drawImage(p.glyph, p.x*(width+p.w)-p.w, p.y*(height+p.h)-p.h, p.w, p.h)
      }
    }
    const resize = new ResizeObserver(() => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const dpr = Math.min(devicePixelRatio, 2)
      canvas.width = width*dpr
      canvas.height = height*dpr
      ctx.setTransform(dpr,0,0,dpr,0,0)
      particles = Array.from({ length: Math.min(76,Math.max(22, Math.round(width*height/22200))) }, makeGlyph)
      draw(0)
    })
    function animate(now: number) {
      if (now-last >= (width < 770 ? 32 : 16)) {
        if (width && height) draw(Math.min(.075, (now-last)/1000))
        last = now
      }
      frame = requestAnimationFrame(animate)
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (!document.hidden && !reduced) frame = requestAnimationFrame(animate)
    }
    document.fonts.ready.then(() => {
      if (disposed) return
      resize.observe(canvas)
      document.addEventListener('visibilitychange', sync)
      sync()
    })
    return () => {
      disposed = true
      resize.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [reduced])
  return <canvas className="background" ref={ref} aria-hidden="true" />
}
