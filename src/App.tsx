import { useNavigation, useReducedMotion, pages } from './hooks/useNavigation'
import { useSound } from './hooks/useSound'
import { Sidebar } from './components/Sidebar'
import { Panel } from './components/Panel'
import { AnimatedBackground } from './components/AnimatedBackground'
import { HeadingMotion } from './components/AnimatedHeading'
import { Home } from './components/Home'
import { TerminalWindow } from './components/TerminalWindow'
import { Contact, Experience, Projects, Skills } from './components/Sections'

export default function App() {
  const reduced = useReducedMotion()
  const sound = useSound()
  const navigation = useNavigation(sound.play)
  const {index, navigate, open, setOpen} = navigation
  const views = {
    home: <Home reduced={reduced} navigate={navigate} />,
    about: <TerminalWindow active={index === 1} reduced={reduced} play={sound.play} />,
    projects: <Projects />,
    skills: <Skills />,
    experience: <Experience />,
    contact: <Contact />,
  }
  return <>
    <AnimatedBackground reduced={reduced} />
    <Sidebar {...navigation} sound={sound} />
    {open && <div className="dismiss" onClick={() => setOpen(false)} />}
    <main inert={open} onClick={event => {
      if ((event.target as Element).closest('a, .scrollbar button')) sound.play('click')
    }}>
      <div className="track" style={{transform: 'translate3d(' + (-100*index) + '%,0,0)'}}>
        {pages.map((page,i) => <Panel key={page} page={page} active={index === i}>
          <HeadingMotion.Provider value={index === i && !reduced}>{views[page]}</HeadingMotion.Provider>
        </Panel>)}
      </div>
    </main>
  </>
}
