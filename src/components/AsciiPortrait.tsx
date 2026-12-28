import { useEffect, useRef, useState } from 'react'
import { portfolio } from '../data/portfolio'
import { useReducedMotion } from '../hooks/useNavigation'

const defaults = {
  columns: 164, size: 1.11, spacing: 1.8, brightness: 1.23, contrast: 1,
  saturation: 1.18, threshold: 118, scale: 1.1, alignX: 0.5, alignY: 0.30,
}
type Settings = typeof defaults
const cache = new Map<string, ReturnType<typeof samplePortrait>>()
const ramps = [' .::--=+*oxX%##@@', ' .::~=+x+0X*8%%@@']
const cell = 10
const changeFraction = .006

// Only discard neutral backdrop pixels connected to an outside edge. This
// keeps the white shirt, highlights and glasses inside the silhouette.
function backdrop(data: Uint8ClampedArray, width: number, height: number, threshold: number, bottom: number) {
  const mask = new Uint8Array(width * height)
  const queue: number[] = []
  function add(i: number) {
    if (mask[i] || i >= bottom * width) return
    const offset = 4 * i
    const r = data[offset], g = data[offset+1], b = data[offset+2]
    if (data[offset+3] < 60 || (threshold > 0 && Math.min(r,g,b) > threshold && Math.max(r,g,b)-Math.min(r,g,b) < 17)) {
      mask[i] = 1
      queue.push(i)
    }
  }
  for (let i = 0; i < width; i++) add(i)
  for (let i = 0; i < height; i++) {
    add(i * width)
    add(i * width + width - 1)
  }
  for (const i of queue) {
    if (i % width) add(i - 1)
    if (i % width !== width - 1) add(i + 1)
    if (i >= width) add(i - width)
    if (i + width < mask.length) add(i + width)
  }
  return mask
}

function samplePortrait(image: HTMLImageElement, ratio: number, settings: Settings) {
  const { columns, spacing, scale, alignX, alignY, size, saturation, contrast, brightness, threshold } = settings
  const rows = Math.round(columns * ratio / spacing)
  const sample = document.createElement('canvas')
  sample.width = columns
  sample.height = rows
  const ctx = sample.getContext('2d')!
  const aspect = image.naturalWidth / image.naturalHeight
  const w = Math.max(columns, columns * ratio * aspect) * scale
  const h = w / aspect / spacing
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, (columns-w)*alignX, (rows-h)*alignY, w, h)
  const data = ctx.getImageData(0, 0, columns, rows).data
  // Leave the lower edge unseeded where the shirt meets the photo boundary.
  const bottom = Math.round((rows-h)*alignY + h)
  const mask = backdrop(data, columns, rows, threshold, bottom)
  // Both glyph sets use the same color, cell coordinates and photo sample.
  const atlas = document.createElement('canvas')
  const step = Math.round(cell * spacing)
  atlas.width = columns * cell
  atlas.height = rows * step * ramps.length
  const pen = atlas.getContext('2d')!
  pen.font = '700 ' + (cell * size / 0.65) + 'px "JetBrains Mono", monospace'
  pen.textBaseline = 'middle'
  pen.textAlign = 'center'
  const cells: number[] = []
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] || data[i*4+3] < 60) continue
    const r = data[i*4], g = data[i*4+1], b = data[i*4+2]
    const l = r * .2126 + g * .7152 + b * .0722
    const tone = Math.max(0, Math.min(1, ((l - 128)*contrast + 128) / 255))
    const level = Math.round(Math.pow(tone, .72) * (ramps[0].length - 1))
    if (!level) continue
    const channel = (c: number) => Math.round(((c-l)*saturation+l)*brightness+17)
    const color = [channel(r), channel(g), channel(b)]
    const col = i % columns, row = Math.floor(i / columns)
    const sx = col * cell, sy = row * step
    for (let j = 0; j < ramps.length; j++) {
      const gain = j === 0 ? 1 : 1.12
      pen.fillStyle = 'rgb(' + color.map(c => Math.round(c * gain)).join(',') + ')'
      pen.fillText(ramps[j][level], sx + cell/2, sy + (.52 + j*rows) * step, cell)
    }
    if (ramps[0][level] !== ramps[1][level]) cells.push(i)
  }
  return {atlas, cells, columns, rows, step}
}

// Keep the silhouette fixed. Only the few letters in the current group
// use the alternate glyphs. Each group returns to its original characters.
function createDisplay(canvas: HTMLCanvasElement, portrait: ReturnType<typeof samplePortrait>) {
  const {atlas, cells, columns, rows, step} = portrait
  const height = rows * step
  const layer = document.createElement('canvas')
  layer.width = atlas.width
  layer.height = height
  const pen = layer.getContext('2d')!
  pen.drawImage(atlas, 0, 0)
  const ctx = canvas.getContext('2d')!
  const groups: number[][] = []
  function paint() {
    ctx.imageSmoothingQuality = 'high'
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(layer, 0, 0, canvas.width, canvas.height)
  }
  function replace(index: number, alternate: boolean) {
    const x = (index % columns)*cell, y = Math.floor(index/columns)*step
    pen.clearRect(x, y, cell, step)
    pen.drawImage(atlas, x, y + (alternate ? height : 0), cell, step, x, y, cell, step)
  }
  function tick() {
    if (!cells.length) return
    if (groups.length === 5) {
      for (const index of groups.shift()!) replace(index, false)
    }
    const group = []
    for (let i = 0; i < Math.ceil(cells.length * changeFraction); i++) {
      const index = cells[Math.floor(Math.random()*cells.length)]
      group.push(index)
      replace(index, true)
    }
    groups.push(group)
    paint()
  }
  return {paint, tick}
}

interface Props {
  src: string
  settings?: Partial<Settings>
  lazy?: boolean
}

export function AsciiPortrait({ src, settings, lazy }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion()
  useEffect(() => {
    const canvas = ref.current!
    let disposed = false, visible = false, started = false
    let display: ReturnType<typeof createDisplay> | undefined
    let timer: number | undefined
    function sync() {
      window.clearInterval(timer)
      if (visible && display && !disposed && !reduced && !document.hidden) {
        timer = window.setInterval(display.tick, 180)
      }
    }
    const resize = new ResizeObserver(() => {
      if (!display || disposed || !canvas.clientWidth) return
      const dpr = Math.min(3, window.devicePixelRatio || 1)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      display.paint()
      canvas.dataset.ready = 'true'
    })
    async function load() {
      if (started) return
      started = true
      const options = { ...defaults, ...settings }
      const ratio = canvas.clientHeight / canvas.clientWidth || 1
      const key = JSON.stringify([src, options, ratio.toFixed(2)])
      let portrait = cache.get(key)
      if (!portrait) {
        const image = new Image()
        image.src = src
        await Promise.all([image.decode(), document.fonts.load('700 16px "JetBrains Mono"', 'X')])
        if (disposed) return
        portrait = samplePortrait(image, ratio, options)
        if (cache.size >= 4) cache.delete(cache.keys().next().value!)
        cache.set(key, portrait)
      }
      display = createDisplay(canvas, portrait)
      resize.observe(canvas)
      sync()
    }
    const start = () => load().catch(() => { if (!disposed) setFailed(true) })
    const observer = new IntersectionObserver(entries => {
      visible = entries[entries.length-1].isIntersecting
      if (visible) start()
      sync()
    })
    observer.observe(canvas)
    if (!lazy) start()
    document.addEventListener('visibilitychange', sync)
    return () => {
      disposed = true
      window.clearInterval(timer)
      resize.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [src, settings, lazy, reduced])
  return <div className="portrait" role="img" aria-label={'Colored ASCII portrait of ' + portfolio.fullName}>
    <canvas aria-hidden="true" ref={ref} />
    {failed && <pre>{'##  ##\n## ## \n####  \n## ## \n##  ##'}</pre>}
  </div>
}
