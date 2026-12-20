import { createPortal } from 'react-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { projects } from '../data/portfolio'
import SectionTitle from './SectionTitle'
import YouTubeEmbed from './YouTubeEmbed'
import WebPreview from './WebPreview'
import ImageSlider from './ImageSlider'
import GlassPanel from './GlassPanel'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion'
import {
  fadeUpItem,
  sectionReveal,
  staggerContainer,
  viewportOnce,
} from '../utils/motion'

function DeviceTilt({ className = '', children }) {
  const ref = useRef(null)
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const springRx = useSpring(rx, { stiffness: 200, damping: 20 })
  const springRy = useSpring(ry, { stiffness: 200, damping: 20 })

  const onMove = (e) => {
    const node = ref.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1)
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1)
    ry.set((px - 0.5) * 12)
    rx.set(-(py - 0.5) * 12)
    node.style.setProperty('--gx', `${px * 100}%`)
    node.style.setProperty('--gy', `${py * 100}%`)
  }

  const onLeave = () => {
    rx.set(0)
    ry.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={`device-tilt ${className}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        rotateX: springRx,
        rotateY: springRy,
        transformPerspective: 900,
      }}
    >
      {children}
      <span className="device-tilt__glare" aria-hidden="true" />
    </motion.div>
  )
}

function ProjectLinks({ project }) {
  const links = []

  if (project.googlePlayUrl) {
    links.push(
      <a
        key="google-play"
        href={project.googlePlayUrl}
        target="_blank"
        rel="noreferrer"
        className="project-card__link"
      >
        Google Play ↗
      </a>,
    )
  }

  if (project.appStoreUrl) {
    links.push(
      <a
        key="app-store"
        href={project.appStoreUrl}
        target="_blank"
        rel="noreferrer"
        className="project-card__link"
      >
        App Store ↗
      </a>,
    )
  }

  if (project.repoUrl && project.repoUrl !== '#') {
    links.push(
      <a
        key="github"
        href={project.repoUrl}
        target="_blank"
        rel="noreferrer"
        className="project-card__link"
      >
        GitHub ↗
      </a>,
    )
  }

  if (project.liveUrl && project.liveUrl !== '#') {
    links.push(
      <a
        key="live"
        href={project.liveUrl}
        target="_blank"
        rel="noreferrer"
        className="project-card__link"
      >
        Visit Website ↗
      </a>,
    )
  }

  if (project.youtubeUrl) {
    links.push(
      <a
        key="youtube"
        href={project.youtubeUrl}
        target="_blank"
        rel="noreferrer"
        className="project-card__link"
      >
        Watch Demo ↗
      </a>,
    )
  }

  if (links.length === 0) return null
  return <div className="project-card__links">{links}</div>
}

function MobileDeviceMockup({ project }) {
  return (
    <DeviceTilt className="mockup-mobile">
      <div className="mockup-mobile__frame">
        <div className="mockup-mobile__island" aria-hidden="true" />
        <div className="mockup-mobile__screen">
          <ImageSlider
            key={project.id ?? project.title}
            images={project.images}
            title={project.title}
            autoSlide={project.autoSlide}
          />
        </div>
      </div>
    </DeviceTilt>
  )
}

function BeamWebRTCStage() {
  return (
    <div className="beam-stage">
      <div className="beam-stage__status">
        <span className="beam-stage__dot" aria-hidden="true" />
        <span>WebRTC Mesh · 24ms RTT · HD Audio/Video</span>
      </div>
      <div className="beam-stage__nodes">
        <div className="beam-stage__tile">
          <span className="beam-stage__avatar">DT</span>
          <small>Host · iOS / Android</small>
        </div>
        <div className="beam-stage__signal" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="beam-stage__tile">
          <span className="beam-stage__avatar beam-stage__avatar--peer">
            UX
          </span>
          <small>Peer · Platform Channel</small>
        </div>
      </div>
      <div className="beam-stage__metrics">
        <span>ICE Connected</span>
        <span>DTLS-SRTP</span>
        <span>Signaling Live</span>
      </div>
    </div>
  )
}

function BrowserDeviceMockup({ project }) {
  const displayUrl =
    project.liveUrl ||
    project.webPreviewUrl ||
    project.youtubeUrl ||
    'app.preview'

  return (
    <DeviceTilt className="mockup-browser">
      <div className="mockup-browser__bar">
        <div className="mockup-browser__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="mockup-browser__url">{displayUrl}</span>
      </div>

      {project.youtubeUrl ? (
        <YouTubeEmbed
          url={project.youtubeUrl}
          title={`${project.title} demo video`}
        />
      ) : project.webPreviewUrl ? (
        <WebPreview
          url={project.webPreviewUrl}
          title={`${project.title} website preview`}
        />
      ) : (
        <BeamWebRTCStage />
      )}
    </DeviceTilt>
  )
}

function ProjectShowcaseCard({ project, index, onInspect }) {
  const hasVideo = Boolean(project.youtubeUrl)
  const hasWebPreview = Boolean(project.webPreviewUrl)
  const hasImages = Boolean(project.images?.length)
  const isBrowser =
    project.deviceType === 'browser' || hasVideo || hasWebPreview

  return (
    <motion.div
      variants={fadeUpItem}
      layout
      layoutId={`project-card-${project.id ?? project.title}`}
    >
      <GlassPanel
        as="article"
        className={`project-showcase__card ${project.featured ? 'project-card--featured' : ''}`}
      >
        <div className="project-showcase__media">
          {hasImages && !isBrowser ? (
            <MobileDeviceMockup project={project} />
          ) : (
            <BrowserDeviceMockup project={project} />
          )}
        </div>

        <div className="project-showcase__body">
          <div className="project-card__top">
            <span className="project-card__index">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="project-card__top-actions">
              <span className="project-card__badge">
                {project.category ||
                  (isBrowser ? 'Platform / Web' : 'Mobile App')}
              </span>
              <button
                type="button"
                className="project-card__inspect"
                onClick={() => onInspect(project)}
                aria-label={`Inspect ${project.title}`}
                data-cursor="Inspect"
              >
                ⤢
              </button>
            </div>
          </div>

          <div className="project-showcase__heading">
            <h3>{project.title}</h3>
            {(project.role || project.impact) && (
              <p className="project-showcase__meta">
                {project.role}
                {project.role && project.impact ? ' · ' : ''}
                <span>{project.impact}</span>
              </p>
            )}
          </div>

          <p className="project-showcase__desc">{project.description}</p>

          {project.highlights?.length > 0 && (
            <ul className="project-showcase__highlights">
              {project.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}

          <ul className="project-card__tags">
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>

          <ProjectLinks project={project} />
        </div>
      </GlassPanel>
    </motion.div>
  )
}

function ProjectLightbox({ project, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const hasVideo = Boolean(project.youtubeUrl)
  const hasWebPreview = Boolean(project.webPreviewUrl)
  const hasImages = Boolean(project.images?.length)
  const isBrowser =
    project.deviceType === 'browser' || hasVideo || hasWebPreview

  return (
    <motion.div
      className="project-lightbox__backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="project-lightbox__modal liquid-glass"
        layoutId={`project-card-${project.id ?? project.title}`}
        onClick={(e) => e.stopPropagation()}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
      >
        <div className="project-lightbox__header">
          <div>
            <span className="project-card__badge">
              {project.category ||
                (isBrowser ? 'Platform / Web' : 'Mobile App')}
            </span>
            <h3>{project.title}</h3>
          </div>
          <button
            type="button"
            className="project-lightbox__close"
            onClick={onClose}
            aria-label="Close project preview"
          >
            ✕
          </button>
        </div>

        <div className="project-lightbox__media">
          {hasImages && !isBrowser ? (
            <MobileDeviceMockup project={project} />
          ) : (
            <BrowserDeviceMockup project={project} />
          )}
        </div>

        <p className="project-lightbox__desc">{project.description}</p>

        {project.highlights?.length > 0 && (
          <ul className="project-lightbox__highlights">
            {project.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}

        <ul className="project-card__tags">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <ProjectLinks project={project} />
      </motion.div>
    </motion.div>
  )
}

export default function Projects({ selectedProject, setSelectedProject }) {
  const [activeCategory, setActiveCategory] = useState('All')

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(projects.map((p) => p.category).filter(Boolean)),
    )
    return ['All', ...cats]
  }, [])

  const visibleProjects = useMemo(() => {
    if (activeCategory === 'All') return projects
    return projects.filter((p) => p.category === activeCategory)
  }, [activeCategory])

  return (
    <motion.section
      className="section projects"
      id="projects"
      variants={sectionReveal}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      <motion.div className="container" variants={staggerContainer}>
        <div className="skills__header">
          <SectionTitle
            label="03 · Projects"
            title="Selected mobile & web products"
          />

          <GlassPanel
            className="skills__filters"
            role="tablist"
            aria-label="Filter projects by category"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`skills__filter-btn ${activeCategory === cat ? 'skills__filter-btn--active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </GlassPanel>
        </div>

        <motion.div className="project-showcase__list" layout>
          {visibleProjects.map((project, index) => (
            <ProjectShowcaseCard
              key={project.id ?? project.title}
              project={project}
              index={index}
              onInspect={setSelectedProject}
            />
          ))}
        </motion.div>
      </motion.div>

      {createPortal(
        <AnimatePresence>
          {selectedProject && (
            <ProjectLightbox
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </motion.section>
  )
}
