import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function scrollEffects(shell, scrollProgressRef, scrollVelocityRef) {
  const ctx = gsap.context(() => {
    // Morph liquid chrome metaballs into flowing particles & capture scroll velocity
    ScrollTrigger.create({
      trigger: '#home',
      start: 'top top',
      end: 'bottom+=45% top',
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress
        scrollVelocityRef.current = Math.max(
          -1,
          Math.min(1, self.getVelocity() / 1800),
        )
      },
    })

    // Subtle hero-to-about cinematic parallax glide
    gsap.to('.hero__layout', {
      y: -48,
      opacity: 0.25,
      ease: 'none',
      scrollTrigger: {
        trigger: '#home',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.5,
      },
    })

    // Gradual ambient lighting shift across sections
    const paletteStops = [
      {
        trigger: '#about',
        hue1: 'rgba(110, 195, 255, 0.2)',
        hue2: 'rgba(148, 120, 255, 0.16)',
      },
      {
        trigger: '#projects',
        hue1: 'rgba(138, 165, 255, 0.2)',
        hue2: 'rgba(94, 242, 198, 0.14)',
      },
      {
        trigger: '#contact',
        hue1: 'rgba(124, 232, 255, 0.22)',
        hue2: 'rgba(190, 155, 255, 0.18)',
      },
    ]

    paletteStops.forEach(({ trigger, hue1, hue2 }) => {
      const el = document.querySelector(trigger)
      if (!el) return
      ScrollTrigger.create({
        trigger: el,
        start: 'top 60%',
        end: 'bottom 40%',
        onEnter: () => {
          shell.style.setProperty('--ambient-hue-1', hue1)
          shell.style.setProperty('--ambient-hue-2', hue2)
        },
        onEnterBack: () => {
          shell.style.setProperty('--ambient-hue-1', hue1)
          shell.style.setProperty('--ambient-hue-2', hue2)
        },
      })
    })

    const timeline = shell.querySelector('.experience__timeline')
    const railFill = timeline.querySelector('.experience__rail-fill')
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
  }, shell)
  return () => ctx.revert()
}
