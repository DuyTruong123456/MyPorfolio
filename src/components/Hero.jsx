import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { site } from '../data/portfolio'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion'
import {
  fadeUpItem,
  floatLoop,
  kineticTitle,
  staggerContainer,
} from '../utils/motion'
import MagneticButton from './MagneticButton'
import GlassPanel from './GlassPanel'

const Face3DViewer = lazy(() => import('./Face3DViewer'))

const ROLES = [
  'Mobile & Full-Stack Engineer',
  'Flutter & Cross-Platform Specialist',
  'Real-Time & AI Product Builder',
]

function getHcmcTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    return ''
  }
}

export default function Hero() {
  const cardRef = useRef(null)
  const [roleIndex, setRoleIndex] = useState(0)
  const [localTime, setLocalTime] = useState(getHcmcTime)

  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const springTiltX = useSpring(tiltX, { stiffness: 180, damping: 20 })
  const springTiltY = useSpring(tiltY, { stiffness: 180, damping: 20 })

  useEffect(() => {
    const roleTimer = window.setInterval(() => {
      setRoleIndex((i) => (i + 1) % ROLES.length)
    }, 3400)
    const clockTimer = window.setInterval(() => {
      setLocalTime(getHcmcTime())
    }, 30000)

    return () => {
      window.clearInterval(roleTimer)
      window.clearInterval(clockTimer)
    }
  }, [])

  const handleCardMove = (e) => {
    const node = cardRef.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5
    tiltY.set(px * 12)
    tiltX.set(-py * 12)
  }

  const handleCardLeave = () => {
    tiltX.set(0)
    tiltY.set(0)
  }

  return (
    <section className="hero" id="home">
      <motion.div
        className="container hero__layout"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div className="hero__inner" variants={staggerContainer}>
          <motion.div variants={fadeUpItem}>
            <GlassPanel className="hero__status">
              <span className="hero__status-dot" aria-hidden="true" />
              <span>
                {site.location}
                {localTime ? ` · ${localTime} ICT` : ''} · Available
              </span>
            </GlassPanel>
          </motion.div>

          <motion.h1 className="hero__name" variants={kineticTitle}>
            {site.name}
          </motion.h1>

          <motion.div className="hero__title-wrap" variants={fadeUpItem}>
            <span className="hero__title-prefix">{site.title} ·</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={ROLES[roleIndex]}
                className="hero__title-rotator"
                initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {ROLES[roleIndex]}
              </motion.span>
            </AnimatePresence>
          </motion.div>

          <motion.p className="hero__tagline" variants={fadeUpItem}>
            {site.tagline}
          </motion.p>

          <motion.div className="hero__actions" variants={fadeUpItem}>
            <MagneticButton href="#projects" className="glass-btn--primary">
              View Projects
            </MagneticButton>
            <MagneticButton href="#contact" className="glass-btn--outline">
              Get in Touch
            </MagneticButton>
          </motion.div>

          <motion.p className="hero__hint" variants={fadeUpItem}>
            ✦ Move cursor or click anywhere to ripple liquid chrome · Press ⌘K
          </motion.p>
        </motion.div>

        <motion.div
          ref={cardRef}
          className="hero__tilt-stage"
          variants={fadeUpItem}
          onMouseMove={handleCardMove}
          onMouseLeave={handleCardLeave}
          style={{
            rotateX: springTiltX,
            rotateY: springTiltY,
            transformPerspective: 1000,
          }}
        >
          <GlassPanel className="hero__visual-card hero__visual-card--sweep">
            <div className="hero__media-grid">
              <motion.div className="hero__portrait-wrap" animate={floatLoop}>
                <img
                  src={site.profileImage}
                  alt={`Portrait of ${site.name}`}
                  className="hero__photo"
                  width={360}
                  height={420}
                />
              </motion.div>
              <div className="hero__face-wrap" data-cursor="Drag 3D">
                <Suspense
                  fallback={
                    <div className="face-viewer__fallback">Loading 3D…</div>
                  }
                >
                  <Face3DViewer className="face-viewer--hero" />
                </Suspense>
              </div>
            </div>
            <div className="hero__portrait-caption">
              <strong>5+ Years Shipping Apps</strong>
              <span>Drag 3D Head · iOS · Android · Web</span>
            </div>
          </GlassPanel>
        </motion.div>
      </motion.div>
    </section>
  )
}
