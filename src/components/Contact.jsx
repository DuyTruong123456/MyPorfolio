import { useState } from 'react'
import { site } from '../data/portfolio'
import SectionTitle from './SectionTitle'
import GlassPanel from './GlassPanel'
import MagneticButton from './MagneticButton'
import { AnimatePresence, motion } from 'framer-motion'
import {
  fadeUpItem,
  sectionReveal,
  staggerContainer,
  viewportOnce,
} from '../utils/motion'

const socialLinks = [
  { label: 'GitHub', url: site.social.github },
  { label: 'LinkedIn', url: site.social.linkedin },
  { label: 'Twitter', url: site.social.twitter },
].filter((link) => link.url && link.url !== '#')

function CopyChip({ label, value }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <motion.button
      type="button"
      className={`contact__chip ${copied ? 'contact__chip--copied' : ''}`}
      onClick={handleCopy}
      whileHover={{ y: -2, scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      title={`Copy ${label}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            ✓ Copied {label}
          </motion.span>
        ) : (
          <motion.span
            key="value"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {value}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

export default function Contact() {
  return (
    <motion.section
      className="section contact"
      id="contact"
      variants={sectionReveal}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
    >
      <motion.div className="container" variants={staggerContainer}>
        <GlassPanel className="contact__panel">
          <SectionTitle
            label="05 · Contact"
            title="Let's build something remarkable"
          />

          <motion.p className="contact__text" variants={fadeUpItem}>
            I&apos;m open to mobile and full-stack software engineering roles and
            high-impact product work. Click to copy my email or phone — I reply
            in English or Vietnamese.
          </motion.p>

          <motion.div className="contact__meta" variants={fadeUpItem}>
            <CopyChip label="email" value={site.email} />
            {site.phone && <CopyChip label="phone" value={site.phone} />}
            {site.location && (
              <span className="contact__chip">{site.location}</span>
            )}
          </motion.div>

          <motion.div className="contact__actions" variants={fadeUpItem}>
            <MagneticButton
              href={`mailto:${site.email}`}
              className="glass-btn--primary glass-btn--lg"
            >
              Say Hello
            </MagneticButton>
            {site.resumeUrl && (
              <MagneticButton
                href={site.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="glass-btn--outline glass-btn--lg"
              >
                Download CV
              </MagneticButton>
            )}
          </motion.div>

          {socialLinks.length > 0 && (
            <motion.ul className="contact__meta" variants={staggerContainer}>
              {socialLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="contact__chip"
                  >
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </motion.ul>
          )}
        </GlassPanel>
      </motion.div>
    </motion.section>
  )
}
