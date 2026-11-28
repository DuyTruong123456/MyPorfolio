import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Contact from './components/Contact'
import Footer from './components/Footer'
import LiquidChromeCanvas from './components/LiquidChromeCanvas'
import LiquidCursor from './components/LiquidCursor'
import CommandPalette from './components/CommandPalette'
import { allProjectGalleryImages } from './data/portfolio'
import { preloadImages } from './utils/imagePreload'

const PortfolioChat = lazy(() => import('./components/PortfolioChat'))

gsap.registerPlugin(ScrollTrigger)

function App() {
  const shellRef = useRef(null)
  const scrollProgressRef = useRef(0)
  const scrollVelocityRef = useRef(0)
  const [cmdOpen, setCmdOpen] = useState(false)

  useEffect(() => {
    preloadImages(allProjectGalleryImages)
  }, [])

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
    if (!shell) return undefined

    const ctx = gsap.context(() => {
      // Morph liquid chrome metaballs into flowing particles & capture scroll velocity
      ScrollTrigger.create({
        trigger: '#home',
        start: 'top top',
        end: 'bottom+=45% top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress
          scrollVelocityRef.current = Math.max(
            -1,
            Math.min(1, self.getVelocity() / 1800),
          )
        },
      })

      // Subtle hero-to-about cinematic parallax glide
      gsap.to('.hero__layout', {
        y: -48,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
      })

      // Gradual ambient lighting shift across sections
      const paletteStops = [
        {
          trigger: '#about',
          hue1: 'rgba(110, 195, 255, 0.2)',
          hue2: 'rgba(148, 120, 255, 0.16)',
        },
        {
          trigger: '#projects',
          hue1: 'rgba(138, 165, 255, 0.2)',
          hue2: 'rgba(94, 242, 198, 0.14)',
        },
        {
          trigger: '#contact',
          hue1: 'rgba(124, 232, 255, 0.22)',
          hue2: 'rgba(190, 155, 255, 0.18)',
        },
      ]

      paletteStops.forEach(({ trigger, hue1, hue2 }) => {
        const el = document.querySelector(trigger)
        if (!el) return
        ScrollTrigger.create({
          trigger: el,
          start: 'top 60%',
          end: 'bottom 40%',
          onEnter: () => {
            shell.style.setProperty('--ambient-hue-1', hue1)
            shell.style.setProperty('--ambient-hue-2', hue2)
          },
          onEnterBack: () => {
            shell.style.setProperty('--ambient-hue-1', hue1)
            shell.style.setProperty('--ambient-hue-2', hue2)
          },
        })
      })
    }, shell)

    return () => ctx.revert()
  }, [])

  return (
    <div className="app-shell" ref={shellRef}>
      <div className="liquid-chrome-backdrop" aria-hidden="true">
        <LiquidChromeCanvas
          scrollProgressRef={scrollProgressRef}
          scrollVelocityRef={scrollVelocityRef}
        />
      </div>
      <LiquidCursor />
      <Navbar onOpenCommandPalette={() => setCmdOpen(true)} />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <Suspense fallback={null}>
        <PortfolioChat />
      </Suspense>
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  )
}

export default App
