import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { about, site } from '../data/portfolio'
import SectionTitle from './SectionTitle'
import GlassPanel from './GlassPanel'
import { animate, motion, useInView } from 'framer-motion'
import {
  fadeUpItem,
  sectionReveal,
  staggerContainer,
  viewportOnce,
} from '../utils/motion'

const Face3DViewer = lazy(() => import('./Face3DViewer'))

const PILLARS = [
  {
    title: 'Cross-Platform UI',
    detail: 'Flutter, React Native & native iOS/Android bridges',
  },
  {
    title: 'Real-Time & AI',
    detail: 'WebRTC calling, WebSockets & LLM avatar streams',
  },
  {
    title: 'Store Releases',
    detail: 'End-to-end App Store & Google Play delivery',
  },
]

function AnimatedStatValue({ value }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const match = /^(\d+)(.*)$/.exec(value)
  const [display, setDisplay] = useState(() => (match ? `0${match[2]}` : value))

  useEffect(() => {
    if (!inView || !match) return undefined
    const target = Number(match[1])
    const suffix = match[2]
    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplay(`${Math.round(latest)}${suffix}`)
      },
    })
    return () => controls.stop()
  }, [inView, value]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span ref={ref} className="about__stat-value">
      {match ? display : value}
    </span>
  )
}

export default function About() {
  const [mediaMode, setMediaMode] = useState('portrait')

  return (
    <motion.section
      className="section about"
      id="about"
      variants={sectionReveal}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      <motion.div className="container" variants={staggerContainer}>
        <SectionTitle
          label="01 · About"
          title="Engineering fluid mobile & full-stack products"
        />

        <div className="about__bento">
          <motion.div variants={fadeUpItem} className="about__bento-media">
            <GlassPanel className="about__media-card">
              <div className="about__media-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mediaMode === 'portrait'}
                  className={`about__tab ${mediaMode === 'portrait' ? 'about__tab--active' : ''}`}
                  onClick={() => setMediaMode('portrait')}
                >
                  Portrait
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mediaMode === '3d'}
                  className={`about__tab ${mediaMode === '3d' ? 'about__tab--active' : ''}`}
                  onClick={() => setMediaMode('3d')}
                >
                  Interactive 3D
                </button>
              </div>

              <div className="about__media-stage">
                {mediaMode === 'portrait' ? (
                  <img
                    src={site.profileImage}
                    alt={`Portrait of ${site.name}`}
                    className="about__photo"
                    width={320}
                    height={360}
                  />
                ) : (
                  <Suspense
                    fallback={
                      <div className="face-viewer__fallback">Loading 3D…</div>
                    }
                  >
                    <Face3DViewer className="face-viewer--hero" />
                  </Suspense>
                )}
              </div>
            </GlassPanel>
          </motion.div>

          <motion.div variants={fadeUpItem} className="about__bento-main">
            <GlassPanel className="about__content-card">
              {about.paragraphs.map((text) => (
                <p key={text.slice(0, 32)}>{text}</p>
              ))}

              <ul className="about__stats">
                {about.highlights.map((item) => (
                  <li key={item.label} className="about__stat">
                    <AnimatedStatValue value={item.value} />
                    <span className="about__stat-label">{item.label}</span>
                  </li>
                ))}
              </ul>
            </GlassPanel>

            <GlassPanel className="about__pillars-card">
              <span className="about__pillars-label">Core Architecture Pillars</span>
              <ul className="about__pillars-grid">
                {PILLARS.map((pillar) => (
                  <li key={pillar.title} className="about__pillar">
                    <strong>{pillar.title}</strong>
                    <span>{pillar.detail}</span>
                  </li>
                ))}
              </ul>
            </GlassPanel>
          </motion.div>
        </div>
      </motion.div>
    </motion.section>
  )
}
