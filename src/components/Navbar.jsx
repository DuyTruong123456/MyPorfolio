import { useEffect, useState } from 'react'
import { navLinks, site } from '../data/portfolio'
import { motion, useScroll, useSpring } from 'framer-motion'
import MagneticButton from './MagneticButton'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeHref, setActiveHref] = useState('#about')

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const ids = navLinks.map((l) => l.href.slice(1))
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean)

    if (elements.length === 0) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`)
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.01 },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <motion.a
          href="#home"
          className="navbar__logo"
          onClick={closeMenu}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="navbar__logo-dot" aria-hidden="true" />
          <span>{site.name}</span>
        </motion.a>

        <button
          type="button"
          className="navbar__toggle"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar__nav ${menuOpen ? 'navbar__nav--open' : ''}`}>
          <ul>
            {navLinks.map((link) => {
              const isActive = activeHref === link.href
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={isActive ? 'navbar__link--active' : ''}
                    onClick={closeMenu}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="navbar__active-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 340,
                          damping: 30,
                        }}
                      />
                    )}
                    <span className="navbar__link-text">{link.label}</span>
                  </a>
                </li>
              )
            })}
          </ul>
          <MagneticButton
            href={site.resumeUrl}
            className="glass-btn--primary navbar__cta"
            target="_blank"
            rel="noreferrer"
            onClick={closeMenu}
            strength={0.2}
          >
            Resume
          </MagneticButton>
        </nav>

        <motion.span
          className="navbar__progress"
          style={{ scaleX }}
          aria-hidden="true"
        />
      </div>
    </header>
  )
}
