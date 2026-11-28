import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { experience } from '../data/portfolio'
import SectionTitle from './SectionTitle'
import GlassPanel from './GlassPanel'
import { motion } from 'framer-motion'
import {
  fadeUpItem,
  sectionReveal,
  staggerContainer,
  viewportOnce,
} from '../utils/motion'

gsap.registerPlugin(ScrollTrigger)

export default function Experience() {
  const timelineRef = useRef(null)
  const railFillRef = useRef(null)

  useEffect(() => {
    const timeline = timelineRef.current
    const railFill = railFillRef.current
    if (!timeline || !railFill) return undefined

    const ctx = gsap.context(() => {
      gsap.fromTo(
        railFill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 72%',
            end: 'bottom 68%',
            scrub: 0.6,
          },
        },
      )

      const nodes = timeline.querySelectorAll('.experience__node')
      nodes.forEach((node) => {
        ScrollTrigger.create({
          trigger: node,
          start: 'top 70%',
          onEnter: () => node.classList.add('experience__node--lit'),
          onLeaveBack: () => node.classList.remove('experience__node--lit'),
        })
      })
    }, timeline)

    return () => ctx.revert()
  }, [])

  return (
    <motion.section
      className="section experience"
      id="experience"
      variants={sectionReveal}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      <motion.div className="container" variants={staggerContainer}>
        <SectionTitle label="04 · Experience" title="Career timeline" />

        <div className="experience__timeline" ref={timelineRef}>
          <div className="experience__rail" aria-hidden="true">
            <div className="experience__rail-fill" ref={railFillRef} />
          </div>

          {experience.map((job) => (
            <motion.div
              key={`${job.company}-${job.period}`}
              variants={fadeUpItem}
              whileHover={{ x: 6 }}
              transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            >
              <GlassPanel as="article" className="experience__item">
                <span className="experience__node" aria-hidden="true" />
                <div className="experience__header">
                  <div>
                    <h3 className="experience__role">{job.role}</h3>
                    {job.url ? (
                      <a
                        href={job.url}
                        className="experience__company"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {job.company} ↗
                      </a>
                    ) : (
                      <p className="experience__company">{job.company}</p>
                    )}
                  </div>
                  <span className="experience__period">{job.period}</span>
                </div>
                <ul className="experience__bullets">
                  {job.bullets.map((bullet) => (
                    <li key={bullet.slice(0, 40)}>{bullet}</li>
                  ))}
                </ul>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.section>
  )
}
