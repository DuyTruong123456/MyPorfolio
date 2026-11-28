export const viewportOnce = { once: true, amount: 0.18 }

export const smoothSpring = {
  type: 'spring',
  stiffness: 110,
  damping: 22,
  mass: 0.75,
}

export const sectionReveal = {
  hidden: { opacity: 0, y: 40, filter: 'blur(12px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
  },
}

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.08,
    },
  },
}

export const fadeUpItem = {
  hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
}

export const kineticTitle = {
  hidden: { opacity: 0, y: 32, letterSpacing: '0.02em', filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    letterSpacing: '-0.03em',
    filter: 'blur(0px)',
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
  },
}

export const floatLoop = {
  y: [0, -8, 0, 6, 0],
  rotate: [0, 0.35, 0, -0.35, 0],
  transition: {
    duration: 9,
    repeat: Infinity,
    ease: 'easeInOut',
  },
}
