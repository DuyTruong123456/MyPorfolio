import { useEffect, useRef, useState } from 'react'
import { about, site } from '../data/portfolio'
import SectionTitle from './SectionTitle'
import GlassPanel from './GlassPanel'
import Face3DViewer from './Face3DViewer'
import { animate, motion, useInView } from 'framer-motion'
import {
  fadeUpItem,
  sectionReveal,
  staggerContainer,
  viewportOnce,
} from '../utils/motion'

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

  return <span ref={ref} className="about__stat-value">{match ? display : value}</span>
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

        <div className="about__grid">
          <motion.div variants={fadeUpItem}>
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
                  <Face3DViewer className="face-viewer--hero" />
                )}
              </div>
            </GlassPanel>
          </motion.div>

          <motion.div variants={fadeUpItem}>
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
          </motion.div>
        </div>
      </motion.div>
    </motion.section>
  )
}
