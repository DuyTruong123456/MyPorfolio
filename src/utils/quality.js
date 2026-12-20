import { useSyncExternalStore } from 'react'

const profiles = [
  { name: 'low', dpr: 0.75, fps: 24, background: 0 },
  { name: 'medium', dpr: 1, fps: 30, background: 24 },
  { name: 'high', dpr: 2, fps: 60, background: 60 },
]

function initialTier() {
  const cores = navigator.hardwareConcurrency ?? 6
  const memory = navigator.deviceMemory ?? 8
  if (
    cores <= 4 ||
    memory <= 4 ||
    navigator.connection?.saveData ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return 0
  return cores < 8 || matchMedia('(pointer: coarse)').matches ? 1 : 2
}

let tier = initialTier()
const listeners = new Set()
function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export function useQuality() {
  return useSyncExternalStore(subscribe, () => profiles[tier])
}

// Measure consecutive active frames only. Ignore startup and idle gaps.
export function frameMonitor(profile, target) {
  let last = 0,
    elapsed = 0,
    frames = 0
  return (now) => {
    if (!tier || profiles[tier] !== profile) return
    const delta = now - last
    last = now
    if (delta > 500 || document.hidden) {
      elapsed = frames = 0
      return
    }
    elapsed += delta
    frames++
    if (elapsed < 2400) return
    if ((frames * 1000) / elapsed < target * 0.72) {
      tier--
      listeners.forEach((listener) => listener())
    }
    elapsed = frames = 0
  }
}
