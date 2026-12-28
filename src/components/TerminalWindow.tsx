import { useEffect, useState } from 'react'
import { portfolio as p } from '../data/portfolio'
import type { PlaySound } from '../hooks/useSound'
import { AnimatedHeading } from './AnimatedHeading'

const host = p.username + '@portfolio'
const cat = 'cat about.txt', list = 'ls focus/'
function Prompt({ command = '' }: { command?: string }) {
  return <div className="prompt"><b>{host}</b>:<strong>~/about</strong>$ {command}</div>
}

export function TerminalWindow({ active, reduced, play }: { active: boolean; reduced: boolean; play: PlaySound }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!active || reduced) return
    let step = 0
    const timer = window.setInterval(() => {
      setCount(++step)
      if (step <= cat.length || (step > 19 && step <= 19+list.length)) play('key')
      if (step >= 30) clearInterval(timer)
    }, 53)
    return () => clearInterval(timer)
  }, [active, reduced, play])
  const ticks = reduced || !active ? 30 : count
  return <div className="terminal">
    <div className="titlebar"><AnimatedHeading>{host + ': ~/about'}</AnimatedHeading>
      <div aria-hidden="true"><span>_</span><span>□</span><span>×</span></div>
    </div>
    <div className="shell">
      <Prompt command={cat.slice(0,ticks)} />
      <div className={'output' + (ticks < 14 ? ' hidden' : '')}>
        <p>{p.fullName}</p>
        <p>{p.biography}</p>
        <p>Status: {p.availability || p.status}</p>
      </div>
      <div className={ticks < 18 ? 'hidden' : ''}><Prompt command={list.slice(0, Math.max(0,ticks-19))} /></div>
      <div className={ticks < 29 ? 'hidden' : ''}>
        <ul className="directories">{p.focus.map(([key,value]) =>
          <li key={key}><strong>{key}/</strong> {value}</li>)}</ul>
        <div className="idle"><Prompt /><span aria-hidden="true" className="cursor">_</span></div>
      </div>
    </div>
  </div>
}
