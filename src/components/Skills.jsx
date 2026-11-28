import { useMemo, useRef, useState } from 'react'
import { skills } from '../data/portfolio'
import SectionTitle from './SectionTitle'
import GlassPanel from './GlassPanel'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import {
  sectionReveal,
  staggerContainer,
  viewportOnce,
} from '../utils/motion'
import {
  FaAws,
  FaBolt,
  FaCode,
  FaCodeBranch,
  FaDatabase,
  FaGlobe,
  FaMobileAlt,
  FaNodeJs,
  FaServer,
} from 'react-icons/fa'
import {
  SiAndroid,
  SiApple,
  SiDart,
  SiFirebase,
  SiFlutter,
  SiJavascript,
  SiReact,
} from 'react-icons/si'

const iconMap = {
  flutter: SiFlutter,
  dart: SiDart,
  react: SiReact,
  android: SiAndroid,
  apple: SiApple,
  web: FaGlobe,
  javascript: SiJavascript,
  nodejs: FaNodeJs,
  csharp: FaServer,
  websocket: FaBolt,
  api: FaCode,
  database: FaDatabase,
  firebase: SiFirebase,
  aws: FaAws,
  git: FaCodeBranch,
  agile: FaMobileAlt,
}

function SkillIcon({ icon }) {
  const Icon = iconMap[icon] ?? FaCode
  return <Icon />
}

function SkillCard({ skill }) {
  const cardRef = useRef(null)
  const iconX = useMotionValue(0)
  const iconY = useMotionValue(0)
  const springX = useSpring(iconX, { stiffness: 260, damping: 18 })
  const springY = useSpring(iconY, { stiffness: 260, damping: 18 })

  const handleMouseMove = (e) => {
    const node = cardRef.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    iconX.set(dx * 0.08)
    iconY.set(dy * 0.14)
  }

  const handleMouseLeave = () => {
    iconX.set(0)
    iconY.set(0)
  }

  return (
    <motion.li
      ref={cardRef}
      layout
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      whileHover={{ y: -5, scale: 1.02 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <GlassPanel className="skills__item">
        <motion.span
          className="skills__icon"
          aria-hidden="true"
          style={{ x: springX, y: springY }}
        >
          <SkillIcon icon={skill.icon} />
        </motion.span>
        <div className="skills__meta">
          <span className="skills__label">{skill.label}</span>
          {skill.category && (
            <span className="skills__cat">{skill.category}</span>
          )}
        </div>
      </GlassPanel>
    </motion.li>
  )
}

export default function Skills() {
  const [activeCategory, setActiveCategory] = useState('All')

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(skills.map((s) => s.category).filter(Boolean)),
    )
    return ['All', ...cats]
  }, [])

  const visibleSkills = useMemo(() => {
    if (activeCategory === 'All') return skills
    return skills.filter((s) => s.category === activeCategory)
  }, [activeCategory])

  return (
    <motion.section
      className="section skills"
      id="skills"
      variants={sectionReveal}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      <motion.div className="container" variants={staggerContainer}>
        <div className="skills__header">
          <SectionTitle label="02 · Skills" title="Technologies I craft with" />

          <GlassPanel
            className="skills__filters"
            role="tablist"
            aria-label="Filter skills by category"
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

        <motion.ul className="skills__grid" layout>
          {visibleSkills.map((skill) => (
            <SkillCard key={skill.label} skill={skill} />
          ))}
        </motion.ul>
      </motion.div>
    </motion.section>
  )
}
