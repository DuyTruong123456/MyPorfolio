import { useRef } from 'react'
import { motion } from 'framer-motion'

/**
 * Translucent Apple Liquid Glass surface with cursor-tracking specular refraction.
 */
export default function GlassPanel({
  as = 'div',
  className = '',
  children,
  onMouseMove,
  ...props
}) {
  const ref = useRef(null)

  const handleMouseMove = (e) => {
    const node = ref.current
    if (node) {
      const rect = node.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100
      const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100
      node.style.setProperty('--mx', `${x}%`)
      node.style.setProperty('--my', `${y}%`)
    }
    onMouseMove?.(e)
  }

  const Component = motion[as] || motion.div

  return (
    <Component
      ref={ref}
      className={`liquid-glass ${className}`}
      onMouseMove={handleMouseMove}
      {...props}
    >
      {children}
    </Component>
  )
}
