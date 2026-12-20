import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { useQuality } from './utils/quality'
import LiquidCursor from './components/LiquidCursor'
import CommandPalette from './components/CommandPalette'
const LiquidChromeCanvas = lazy(() => import('./components/LiquidChromeCanvas'))
const PortfolioChat = lazy(() => import('./components/PortfolioChat'))

function App() {
  const shellRef = useRef(null)
  const scrollProgressRef = useRef(0)
  const scrollVelocityRef = useRef(0)
  const [cmdOpen, setCmdOpen] = useState(false)

  const quality = useQuality()
  const [chatOpen, setChatOpen] = useState(false)
  const [project, setProject] = useState(null)

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const shell = shellRef.current
    if (!shell || !quality.background) return undefined

    let active = true
    let cleanup
    import('./utils/scrollEffects').then(({ scrollEffects }) => {
      if (active)
        cleanup = scrollEffects(shell, scrollProgressRef, scrollVelocityRef)
    })
    return () => {
      active = false
      cleanup?.()
    }
  }, [quality.background])

  return (
    <div className="app-shell" data-quality={quality.name} ref={shellRef}>
      <div className="liquid-chrome-backdrop" aria-hidden="true">
        {quality.background > 0 && !chatOpen && (
          <Suspense fallback={null}>
            <LiquidChromeCanvas
              quality={quality}
              scrollProgressRef={scrollProgressRef}
              scrollVelocityRef={scrollVelocityRef}
            />
          </Suspense>
        )}
      </div>
      {quality.name === 'high' && !chatOpen && <LiquidCursor />}
      <Navbar onOpenCommandPalette={() => setCmdOpen(true)} />
      <main>
        <Hero onChat={() => setChatOpen(true)} />
        <About />
        <Skills />
        <Projects selectedProject={project} setSelectedProject={setProject} />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <Suspense fallback={null}>
        <PortfolioChat
          open={chatOpen}
          setOpen={setChatOpen}
          onProject={setProject}
        />
      </Suspense>
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  )
}

export default App
