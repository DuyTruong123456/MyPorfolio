import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

/**
 * Dual-layer Apple Liquid Glass cursor for desktop pointers.
 * Automatically disables on touch devices and prefers-reduced-motion.
 */
export default function LiquidCursor() {
  const [enabled] = useState(() => {
    if (typeof window === 'undefined') return false
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    return finePointer && !reducedMotion
  })
  const [visible, setVisible] = useState(false)
  const [label, setLabel] = useState('')
  const [pressed, setPressed] = useState(false)

  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)
  const ringX = useSpring(cursorX, { stiffness: 320, damping: 28, mass: 0.4 })
  const ringY = useSpring(cursorY, { stiffness: 320, damping: 28, mass: 0.4 })

  useEffect(() => {
    if (!enabled) return undefined

    const onMove = (e) => {
      cursorX.set(e.clientX)
      cursorY.set(e.clientY)
      if (!visible) setVisible(true)

      const target = e.target?.closest?.('[data-cursor], a, button')
      if (target) {
        setLabel(target.getAttribute('data-cursor') || '•')
      } else {
        setLabel('')
      }
    }

    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)
    const onLeave = () => setVisible(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled, cursorX, cursorY, visible])

  if (!enabled || !visible) return null

  const hasText = label && label !== '•'
  const isInteractive = Boolean(label)

  return (
    <div className="liquid-cursor-layer" aria-hidden="true">
      <motion.div
        className={`liquid-cursor__ring ${isInteractive ? 'liquid-cursor__ring--active' : ''} ${hasText ? 'liquid-cursor__ring--labeled' : ''}`}
        style={{
          x: ringX,
          y: ringY,
          scale: pressed ? 0.86 : 1,
        }}
      >
        {hasText && <span className="liquid-cursor__label">{label}</span>}
      </motion.div>
      <motion.div
        className="liquid-cursor__dot"
        style={{ x: cursorX, y: cursorY }}
      />
    </div>
  )
}
