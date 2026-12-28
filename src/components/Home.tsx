import { useEffect, useState } from 'react'
import { portfolio } from '../data/portfolio'
import type { Navigate } from '../hooks/useNavigation'
import { AsciiPortrait } from './AsciiPortrait'
import { AnimatedHeading } from './AnimatedHeading'

const symbols = '!<>-_/[]{}=+*#?%'
const { hero } = portfolio
function scramble(text: string, progress: number) {
  return Array.from(text, (letter, i) => letter === ' ' || progress * text.length >= i+1
    ? letter : symbols[Math.floor(Math.random() * symbols.length)]).join('')
}

function Reveal({ reduced, navigate }: { reduced: boolean; navigate: Navigate }) {
  const [time, setTime] = useState(reduced ? Infinity : 0)
  useEffect(() => {
    if (reduced) return
    const start = performance.now()
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - start
      if (elapsed >= 3200) clearInterval(timer)
      setTime(elapsed)
    }, 40)
    return () => clearInterval(timer)
  }, [reduced])
  const elapsed = reduced ? Infinity : time
  const chars = Math.floor((elapsed - 650) / 18)
  return <div className="intro surface">
    <AnimatedHeading hero>{hero.heading}</AnimatedHeading>
    <div className="copy">
      {hero.intro.map((line, i) => {
        const count = Math.max(0, chars - hero.intro.slice(0,i).join('').length)
        return <p key={line}><span aria-hidden="true">{line.slice(0,count)}<span className="hidden">{line.slice(count)}</span></span>
          <span className="sr-only">{line}</span>
          {i === hero.intro.length-1 && count >= line.length && <span className="cursor" aria-hidden="true">_</span>}
        </p>
      })}
    </div>
    <div className="actions">
      {(['View Projects', 'Get in Touch'] as const).map((label,i) =>
        <button key={label} aria-label={label} className={'btn' + (!i ? ' primary' : '')}
          onClick={() => navigate(i ? 'contact' : 'projects')}>
          [ {scramble(label,(elapsed-430-i*100)/650)} ]
        </button>)}
    </div>
  </div>
}

export function Home(props: { reduced: boolean; navigate: Navigate }) {
  return <div className="hero">
    <Reveal {...props} />
    <AsciiPortrait src={portfolio.profilePhoto} />
  </div>
}
