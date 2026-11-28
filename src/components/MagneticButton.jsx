import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

/**
 * Apple Liquid Glass interactive button with magnetic pointer pull,
 * cursor-tracking specular sheen, and expanding liquid click ripple.
 */
export default function MagneticButton({
  as = 'a',
  className = '',
  children,
  strength = 0.28,
  onPointerDown,
  ...props
}) {
  const ref = useRef(null)
  const [ripples, setRipples] = useState([])
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 })
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 })

  const handleMouseMove = (e) => {
    const node = ref.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const relX = e.clientX - rect.left
    const relY = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    x.set((relX - centerX) * strength)
    y.set((relY - centerY) * strength)

    node.style.setProperty('--mx', `${(relX / rect.width) * 100}%`)
    node.style.setProperty('--my', `${(relY / rect.height) * 100}%`)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  const handlePointerDown = (e) => {
    const node = ref.current
    if (node) {
      const rect = node.getBoundingClientRect()
      const rx = e.clientX - rect.left
      const ry = e.clientY - rect.top
      const id = Date.now() + Math.random()
      setRipples((prev) => [...prev.slice(-2), { id, x: rx, y: ry }])
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id))
      }, 650)
    }
    onPointerDown?.(e)
  }

  const Component = as === 'button' ? motion.button : motion.a

  return (
    <Component
      ref={ref}
      className={`glass-btn ${className}`}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handlePointerDown}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      {...props}
    >
      <span className="glass-btn__sheen" aria-hidden="true" />
      {ripples.map((r) => (
        <span
          key={r.id}
          className="glass-btn__ripple"
          style={{ left: r.x, top: r.y }}
          aria-hidden="true"
        />
      ))}
      <span className="glass-btn__label">{children}</span>
    </Component>
  )
}
