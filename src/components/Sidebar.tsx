import { portfolio } from '../data/portfolio'
import { pages, type useNavigation } from '../hooks/useNavigation'
import type { useSound } from '../hooks/useSound'

type Props = ReturnType<typeof useNavigation> & { sound: ReturnType<typeof useSound> }

export function Sidebar({index, navigate, open, setOpen, sound}: Props) {
  const position = index / (pages.length - 1) * 100 + '%'
  return <header>
    <button className="brand" onClick={() => navigate('home')}>{portfolio.shortName}</button>
    <span className="hint" aria-hidden="true"><span>&lt;-</span> swipe <span>-&gt;</span></span>
    <nav id="navigation" aria-label="Sections" className={open ? 'open' : ''}>
      {pages.map((page, i) => <a key={page} href={'#' + page}
        onClick={e => { if (!e.ctrlKey && !e.metaKey) { e.preventDefault(); navigate(page) } }}
        aria-current={i === index ? 'page' : undefined}
        style={{animationDelay: i * 55 + 'ms'}}>
        <span aria-hidden="true">{i === index ? '[*]' : '>'}</span>{' ./' + page}
      </a>)}
    </nav>
    <div className="controls">
      <button className="sfx" aria-label="Sound effects" aria-pressed={sound.enabled}
        onClick={sound.toggle}>[ sfx:{sound.enabled ? 'on' : 'off'} ]</button>
      <button className="menu" aria-label="Toggle navigation menu" aria-controls="navigation"
        aria-expanded={open} onClick={() => {
          setOpen(!open)
          sound.play('click')
          if (!open) requestAnimationFrame(() => document.querySelector<HTMLElement>('nav [aria-current]')?.focus())
        }}>
        <span />
      </button>
    </div>
    <div className="progress" style={{width: position, height: position}} />
  </header>
}
