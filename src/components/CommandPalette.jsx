import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  FiArrowRight,
  FiCompass,
  FiCopy,
  FiFileText,
  FiLayers,
  FiSearch,
} from 'react-icons/fi'
import { navLinks, projects, site } from '../data/portfolio'

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [copiedMsg, setCopiedMsg] = useState('')
  const inputRef = useRef(null)

  const items = useMemo(() => {
    const sectionActions = navLinks.map((link) => ({
      id: `nav-${link.href}`,
      group: 'Navigate',
      title: `Go to ${link.label}`,
      subtitle: link.href,
      icon: FiCompass,
      run: () => {
        document
          .querySelector(link.href)
          ?.scrollIntoView({ behavior: 'smooth' })
        onClose()
      },
    }))

    const projectActions = projects.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      title: p.title,
      subtitle: p.tags.join(' · '),
      icon: FiLayers,
      run: () => {
        document
          .querySelector('#projects')
          ?.scrollIntoView({ behavior: 'smooth' })
        onClose()
      },
    }))

    const quickActions = [
      {
        id: 'copy-email',
        group: 'Quick Actions',
        title: 'Copy Email Address',
        subtitle: site.email,
        icon: FiCopy,
        run: async () => {
          try {
            await navigator.clipboard.writeText(site.email)
            setCopiedMsg('Copied email!')
            window.setTimeout(() => {
              setCopiedMsg('')
              onClose()
            }, 650)
          } catch {
            onClose()
          }
        },
      },
      {
        id: 'open-cv',
        group: 'Quick Actions',
        title: 'Open Resume / CV (PDF)',
        subtitle: 'Opens in new tab',
        icon: FiFileText,
        run: () => {
          window.open(site.resumeUrl, '_blank', 'noreferrer')
          onClose()
        },
      },
    ]

    const all = [...quickActions, ...sectionActions, ...projectActions]
    const q = query.trim().toLowerCase()
    if (!q) return all
    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    )
  }, [query, onClose])

  useEffect(() => {
    if (!open) return undefined
    const id = window.setTimeout(() => inputRef.current?.focus(), 40)
    return () => window.clearTimeout(id)
  }, [open])

  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((i) =>
          items.length ? (i - 1 + items.length) % items.length : 0,
        )
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault()
        items[activeIndex].run()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, items, activeIndex, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmd-palette__backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="cmd-palette__modal liquid-glass"
            role="dialog"
            aria-modal="true"
            aria-label="Spotlight command palette"
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cmd-palette__search">
              <FiSearch className="cmd-palette__search-icon" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                placeholder="Jump to section, project, or action…"
                aria-label="Search commands"
              />
              <kbd className="cmd-palette__kbd">ESC</kbd>
            </div>

            {copiedMsg && (
              <div className="cmd-palette__toast">{copiedMsg}</div>
            )}

            <ul className="cmd-palette__list">
              {items.length === 0 ? (
                <li className="cmd-palette__empty">No matching actions</li>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`cmd-palette__item ${idx === activeIndex ? 'cmd-palette__item--active' : ''}`}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={item.run}
                      >
                        <span className="cmd-palette__item-icon">
                          <Icon />
                        </span>
                        <span className="cmd-palette__item-meta">
                          <strong>{item.title}</strong>
                          <small>{item.subtitle}</small>
                        </span>
                        <FiArrowRight className="cmd-palette__item-arrow" />
                      </button>
                    </li>
                  )
                })
              )}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
