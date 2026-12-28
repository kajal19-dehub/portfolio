import { createContext, Fragment, useContext, useEffect, useState } from 'react'

export const HeadingMotion = createContext(false)

const symbols = '01!<>-_/#[]{}=+*?^'
const duration = 980

// A leading edge scrambles the text. A second edge locks the letters
// back into place, starting before the first edge reaches the end.
function wave(text: string, elapsed: number) {
  const progress = elapsed / duration
  return Array.from(text, (letter, i) => {
    const position = i / Math.max(1, text.length - 1)
    if (letter === ' ' || progress < position * .44 || progress >= .31 + position * .69) return letter
    return symbols[Math.floor(Math.random() * symbols.length)]
  }).join('')
}

interface Props {
  children: string | string[]
  dots?: boolean
  hero?: boolean
}

export function AnimatedHeading({ children, dots, hero }: Props) {
  const enabled = useContext(HeadingMotion)
  const [elapsed, setElapsed] = useState(duration)
  useEffect(() => {
    if (!enabled) {
      setElapsed(duration)
      return
    }
    const start = performance.now() + (hero ? 0 : 220)
    const timer = window.setInterval(() => {
      const time = performance.now() - start
      if (time < 0) return
      setElapsed(Math.min(duration, time))
      if (time >= duration) clearInterval(timer)
    }, 32)
    return () => clearInterval(timer)
  }, [enabled, hero])

  const Tag = hero ? 'h1' : 'h2'
  const lines = typeof children === 'string' ? [children] : children
  const label = lines.join(' ')
  const value = enabled && elapsed < duration ? wave(label, elapsed) : label
  let offset = 0
  return <Tag aria-label={label + (dots ? '..' : '')}>
    {lines.map((line, i) => {
      const part = value.slice(offset, offset + line.length)
      offset += line.length + 1
      return <span key={line} aria-hidden="true" style={hero ? {animationDelay: i*110 + 'ms'} : undefined}>
        {part.split(' ').map((word, j) => <Fragment key={j}>
          {j > 0 && ' '}<span className="heading-word">{word}</span>
        </Fragment>)}
      </span>
    })}
    {dots && <span className="dots" aria-hidden="true">..</span>}
  </Tag>
}
